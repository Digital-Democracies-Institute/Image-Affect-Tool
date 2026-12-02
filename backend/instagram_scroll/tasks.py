from celery import shared_task
from django.conf import settings

import requests
import os
import cv2
import numpy as np
import pandas as pd
from PIL import Image
import glob
import imagehash
import subprocess
import torch
import torchvision.transforms as transforms
from torchvision.models import resnet50
import datetime
import re
import shutil
import psycopg2
from psycopg2.extras import execute_values

import boto3
from dotenv import load_dotenv

import multiprocessing

from django.utils import timezone
import time

from django.contrib.auth.models import User
from image_affect import object_storage
from image_affect.models import UserImage, ImageAffect
from .models import TaskMetadata
from .constants import FRAME_RATE

# Set the start method for multiprocessing to 'spawn'
multiprocessing.set_start_method('spawn', force=True)

load_dotenv()

aws_access_key_id = os.getenv('aws_access_key_id')
aws_secret_access_key = os.getenv('aws_secret_access_key')
s3_bucket_name = os.getenv('s3_bucket_name')
aws_region_name = os.getenv('aws_region_name')


@shared_task(bind=True)
def process_video(self, file_path, username, metadata_pk):
    """
    Processes a video by:
    1. Extracting frames
    2. Cropping out empty areas
    3. De-duplicating via perceptual hash
    4. Grouping by similarity
    5. **Always** saving one (median) PNG per group (no GIF creation)
    """
    print(f"Received file path: {file_path}")
    print(f"Current working directory: {os.getcwd()}")
    print(f"Contents of current directory: {os.listdir('.')}")
    print(f"Contents of /app/backend/media: {os.listdir('/app/backend/media')}")

    task_id = self.request.id
    print("processing for", username)
    start_time = time.time()

    # switched from creating task id here to back at the upload AI
    # now we're just looking to update it as celery processes
    #task_metadata = TaskMetadata.objects.filter(pk=metadata_pk)
    #task_metadata.update(status='IN_PROGRESS')

    task_metadata = TaskMetadata.objects.get(pk=metadata_pk)
    task_metadata.status = "IN_PROGRESS"
    task_metadata.task_id = task_id
    task_metadata.save(update_fields=["status", "task_id"])
    
    # task_metadata = TaskMetadata.objects.create(
    #     task_id=task_id,
    #     username=username,
    #     video_filename=file_path,
    #     status='IN_PROGRESS'
    # )

    s3_client = boto3.client(
        's3',
        aws_access_key_id=aws_access_key_id,
        aws_secret_access_key=aws_secret_access_key,
        region_name=aws_region_name
    )

    print(f"Processed {file_path}")
    local_video_path = file_path
    print(local_video_path)

    # Initialize the pretrained ResNet model
    model = resnet50(pretrained=True)
    model.eval()  # evaluation mode
    model = torch.nn.Sequential(*(list(model.children())[:-1]))

    preprocess = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406],
                             std=[0.229, 0.224, 0.225]),
    ])

    curr_dir = "/app/backend/media"
    print(curr_dir)
    frames_folder = os.path.join(curr_dir, f"frames_{task_id}")
    images_folder = os.path.join(curr_dir, f"images_{task_id}")
    cropped_folder = os.path.join(curr_dir, f"cropped_{task_id}")

    os.makedirs(frames_folder, exist_ok=True)
    os.makedirs(images_folder, exist_ok=True)
    os.makedirs(cropped_folder, exist_ok=True)

    # 1. Extract frames
    extract_frames(local_video_path, frames_folder, frame_rate=FRAME_RATE)

    # Frames stay on disk; each step below reads one frame at a time (the previous version also
    # loaded every frame into memory three times over, ~10 MB per frame, and never used those copies)
    frame_paths = sorted(glob.glob(os.path.join(frames_folder, "*.png")), key=extract_number_f)
    mode = detect_background_mode(frame_paths)
    light_bg = mode == "light"
    print(f"Background mode: {mode} (crops look for {'white' if light_bg else 'black'} rows)")

    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - Creating Crops")

    # 3. Crop each extracted frame
    image_paths = sorted(
        glob.glob(os.path.join(frames_folder, "*.png")),
        key=extract_number_f
    )
    for i, img_path in enumerate(image_paths):
        img = cv2.imread(img_path)
        if img is None:
            continue
        top_edge, bottom_edge = find_image_boundaries(img, light_background=light_bg)
        cropped_img = img[top_edge:bottom_edge + 1, :]
        out_path = os.path.join(cropped_folder, f"cropped_image_{i+1}.png")
        cv2.imwrite(out_path, cropped_img)

    # 4. De-duplicate via perceptual hashing
    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - First-pass filtering for duplication removal")
    cropped_image_paths = glob.glob(os.path.join(cropped_folder, "cropped_*.png"))
    image_hashes = {}
    for img_path in cropped_image_paths:
        hval = calculate_image_hash(img_path)
        image_hashes.setdefault(hval, []).append(img_path)

    # Frame map for the on-screen time: the frame kept for each hash stands for every frame that
    # had that hash, wherever it was in the video (cropped_image_N comes from video frame N)
    frames_represented = {}
    for hval, paths in image_hashes.items():
        frames_represented[paths[0]] = [extract_number_c(p) for p in paths]
        if len(paths) > 1:
            for dup_path in paths[1:]:
                try:
                    os.remove(dup_path)
                except OSError as e:
                    print(f"Error deleting {dup_path}: {e.strerror}")

    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - Deleting images that are too small")
    # 5. Filter out small images
    cropped_image_paths_2nd = glob.glob(os.path.join(cropped_folder, "cropped_*.png"))
    for img_path in cropped_image_paths_2nd:
        img_cv = cv2.imread(img_path)
        if img_cv is None:
            continue
        height, width = img_cv.shape[:2]
        area = width * height
        if area <= 500000:
            os.remove(img_path)

    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - Calculating similarity between images")
    cropped_image_paths_3rd = sorted(
        glob.glob(os.path.join(cropped_folder, "cropped_*.png")),
        key=extract_number_c
    )

    # 6. Group by similarity
    similarities = calculate_similarities_for_pairs(cropped_image_paths_3rd, model, preprocess)
    image_groups = group_images_by_similarity(cropped_image_paths_3rd, similarities, threshold=0.80)

    # 7. **Save a single PNG** (the median image) per group
    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - Saving single PNGs")
    final_image_list = []
    total_on_screen = 0.0
    for index, group in enumerate(image_groups):
        # Every video frame this image stands for: its group plus their deleted hash duplicates
        group_frames = {n for p in group for n in frames_represented.get(p, [extract_number_c(p)])}
        on_screen = estimate_on_screen_time(group_frames, FRAME_RATE)
        total_on_screen += on_screen["duration_seconds"] or 0.0

        # Always pick the median frame
        middle_idx = len(group) // 2
        representative_path = group[middle_idx]
        image = Image.open(representative_path)

        output_png_path = os.path.join(images_folder, f"{task_id}-{index+1}.png")
        image_name = f"{task_id}-{index+1}"
        image.save(output_png_path)

        if object_storage.enabled():
            owner_id = User.objects.get(username=username).pk
            image_url = object_storage.upload(
                output_png_path, f"user-{owner_id}/{task_id}/{index+1}.png"
            )
        elif settings.IS_PRODUCTION:
            s3_client.upload_file(
                output_png_path,
                s3_bucket_name,
                image_name,
                ExtraArgs={"ACL": "public-read", "ContentType": "image/png"}
            )
            image_url = f"https://{s3_bucket_name}.s3.{aws_region_name}.amazonaws.com/{image_name}"
        else:
            image_url = output_png_path

        # Save user image
        UserImage.objects.create(
            user=User.objects.get(username=username),
            scroll_session=TaskMetadata.objects.get(task_id=task_id),
            image_url=image_url,
            **on_screen
        )
        final_image_list.append(output_png_path)

    print(f"{datetime.datetime.now():%Y-%m-%d %H:%M:%S} - Done; "
          f"on-screen time of the {len(final_image_list)} images adds up to {total_on_screen:.1f} s")
    # Save final list to CSV
    df = pd.DataFrame(final_image_list, columns=["image_path"])
    df.to_csv(os.path.join(images_folder, "final_images.csv"), index=False)

    # 8. Record metadata
    task_metadata.status = "COMPLETED"
    task_metadata.completed_at = timezone.now()
    task_metadata.duration = time.time() - start_time
    task_metadata.number_of_images = len(final_image_list)
    task_metadata.video_length = get_video_length(file_path)
    task_metadata.file_size = os.path.getsize(file_path)
    task_metadata.save()

    # Cleanup
    shutil.rmtree(cropped_folder)
    shutil.rmtree(frames_folder)
    shutil.rmtree(images_folder)

def detect_background_mode(frame_paths, sample_rows=10, max_frames=9):
    """
    Decides whether the recording shows the app in light or dark mode from the app's borders:
    the top and bottom strips of the screen (status bar, app header, tab bar), which are drawn in
    the app's background colour. Medians ignore the icons and text in those strips; several frames
    are sampled so a passing banner can't decide it; per frame the brighter strip counts, so a
    black Android navigation bar under a light-mode app still reads as light.
    Returns 'light' or 'dark', or 'unknown' if no frame could be read. Full-screen apps such as
    TikTok have no such borders, so there the answer is arbitrary.
    """
    if not frame_paths:
        return "unknown"
    step = max(1, len(frame_paths) // max_frames)
    brightness = []
    for path in frame_paths[::step][:max_frames]:
        img = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
        if img is None:
            continue
        top = float(np.median(img[:sample_rows, :]))
        bottom = float(np.median(img[-sample_rows:, :]))
        brightness.append(max(top, bottom))
    if not brightness:
        return "unknown"
    return "light" if float(np.median(brightness)) >= 128 else "dark"

def extract_frames(video_path, output_folder, frame_rate=2):
    """
    Extract frames from a video at the specified frame_rate using ffmpeg.
    """
    print("from extract_frames function:", video_path)
    command = [
        "ffmpeg",
        "-i", video_path,
        "-vf", f"fps={frame_rate}",
        f"{output_folder}/frame_%04d.png"
    ]
    subprocess.run(command)


def find_image_boundaries(image, threshold=10, light_background=True):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    middle_row = gray.shape[0] // 2

    if light_background:
        # For images with a light background, look for rows near white
        for top_edge in range(middle_row, -1, -1):
            if np.all(gray[top_edge] > 245):
                break
        else:
            top_edge = 0

        for bottom_edge in range(middle_row, gray.shape[0]):
            if np.all(gray[bottom_edge] > 245):
                break
        else:
            bottom_edge = gray.shape[0] - 1
    else:
        # For images with a dark background, look for rows near black
        for top_edge in range(middle_row, -1, -1):
            if np.all(gray[top_edge] <= threshold):
                break
        else:
            top_edge = 0

        for bottom_edge in range(middle_row, gray.shape[0]):
            if np.all(gray[bottom_edge] <= threshold):
                break
        else:
            bottom_edge = gray.shape[0] - 1

    return top_edge, bottom_edge


def calculate_image_hash(image_path):
    with Image.open(image_path) as img:
        return imagehash.phash(img)


def extract_number_c(filename):
    # Just look for "cropped_image_####.png"
    match = re.search(r"cropped_image_(\d+)\.png$", filename)
    if match:
        return int(match.group(1))
    return 0


def extract_number_f(filename):
    # Just look for "frame_####.png"
    match = re.search(r"frame_(\d+)\.png$", filename)
    if match:
        return int(match.group(1))
    return 0


def crop_to_smallest_common_size(image_filenames):
    min_height = float("inf")
    min_width = float("inf")
    images = []

    for filename in image_filenames:
        img = Image.open(filename)
        images.append(img)
        if img.width < min_width:
            min_width = img.width
        if img.height < min_height:
            min_height = img.height

    cropped_images = []
    for img in images:
        top = (img.height - min_height) // 2
        left = (img.width - min_width) // 2
        cropped_img = img.crop((left, top, left + min_width, top + min_height))
        cropped_images.append(cropped_img)

    return cropped_images


def estimate_on_screen_time(frame_numbers, frame_rate):
    """Approximate on-screen time of one saved image.

    frame_numbers: the sampled video frames the image stands for (its similarity group plus the
    frames deleted as exact perceptual-hash duplicates of them). Frame N covers the video from
    (N-1)/frame_rate to N/frame_rate seconds.

    duration_seconds counts those frames, so it is the total time on screen even when the person
    scrolled away and came back (hash duplicates are found anywhere in the video). Frames dropped
    as too small (mostly mid-scroll) count for no image, so the durations of a session add up to
    at most the video length. first/last_seen_seconds are the first and last moment the image
    was on screen.
    """
    if not frame_numbers:
        return {"duration_seconds": None, "first_seen_seconds": None, "last_seen_seconds": None}
    return {
        "duration_seconds": round(len(frame_numbers) / frame_rate, 2),
        "first_seen_seconds": round((min(frame_numbers) - 1) / frame_rate, 2),
        "last_seen_seconds": round(max(frame_numbers) / frame_rate, 2),
    }


def get_feature_vector(image_path, model, preprocess):
    image = Image.open(image_path)
    image = preprocess(image).unsqueeze(0)
    with torch.no_grad():
        features = model(image)
    return features.squeeze().numpy()


def calculate_similarities_for_pairs(image_paths_array, model, preprocess):
    """Cosine similarity of each frame with the next one.

    Each frame's feature vector is computed once and reused for both pairs it belongs to
    (computing it per pair did every ResNet pass twice). The results are the same.
    """
    similarities = []
    previous = None
    for path in image_paths_array:
        current = torch.tensor(get_feature_vector(path, model, preprocess)).unsqueeze(0)
        if previous is not None:
            similarities.append(torch.nn.functional.cosine_similarity(previous, current).item())
        previous = current
    return similarities


def group_images_by_similarity(image_paths_array, similarities, threshold=0.80):
    """
    Always forms consecutive groups: if similarity to next is > threshold,
    group them together.
    """
    groups = []
    if not image_paths_array:
        return groups

    current_group = [image_paths_array[0]]
    for i, sim in enumerate(similarities):
        if sim > threshold:
            current_group.append(image_paths_array[i + 1])
        else:
            groups.append(current_group)
            current_group = [image_paths_array[i + 1]]
    if current_group:
        groups.append(current_group)
    return groups


def get_video_length(file_path):
    result = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            file_path
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    print("I AM IN GET_VIDEO LENGTH AND THE RESULT IS:")
    print(result)
    print("stderr:", result.stderr)
    if result.returncode != 0:
        raise RuntimeError(f"ffprobe error: {result.stderr.strip()}")
    return float(result.stdout.strip())
