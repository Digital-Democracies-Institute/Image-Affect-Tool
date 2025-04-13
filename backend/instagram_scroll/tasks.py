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
from image_affect.models import UserImage, ImageAffect

from .models import TaskMetadata

# Set the start method for multiprocessing to 'spawn'
multiprocessing.set_start_method('spawn', force=True)

load_dotenv()

aws_access_key_id = os.getenv('aws_access_key_id')
aws_secret_access_key = os.getenv('aws_secret_access_key')
s3_bucket_name = os.getenv('s3_bucket_name')
aws_region_name = os.getenv('aws_region_name')

@shared_task(bind=True)
def process_video(self, file_path, username):
    # Save the uploaded file locally for processing
    print(f"Received file path: {file_path}")
    print(f"Current working directory: {os.getcwd()}")
    print(f"Contents of current directory: {os.listdir('.')}")
    print(f"Contents of /app/backend/media: {os.listdir('/app/backend/media')}")

    task_id = self.request.id
    print('processing for', username)
    start_time = time.time()

    task_metadata = TaskMetadata.objects.create(
        task_id=task_id,
        username=username,
        video_filename=file_path,
        status='IN_PROGRESS'
    )

    s3_client = boto3.client('s3', 
                             aws_access_key_id=aws_access_key_id, 
                             aws_secret_access_key=aws_secret_access_key, 
                             region_name=aws_region_name)
    
    print(f"Processed {file_path}")

    local_video_path = file_path
    print(local_video_path)
    # Initialize the pretrained ResNet model
    model = resnet50(pretrained=True)
    model.eval()  # Set the model to evaluation mode
    model = torch.nn.Sequential(*(list(model.children())[:-1]))

    preprocess = transforms.Compose([
        transforms.Resize(256),
        transforms.CenterCrop(224),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    curr_dir = '/app/backend/media'
    print(curr_dir)
    frames_folder = os.path.join(curr_dir, f"frames_{task_id}")
    images_folder = os.path.join(curr_dir, f"images_{task_id}")

    os.makedirs(frames_folder, exist_ok=True)
    os.makedirs(images_folder, exist_ok=True)

    # Extract frames
    extract_frames(local_video_path, frames_folder, frame_rate=10)

    file_list = os.listdir(frames_folder)
    gray_images = []
    images = []
    for file in file_list:
        if "jpg" in file.lower() or "png" in file.lower():
            img_gray = cv2.imread(frames_folder + '/' + file, cv2.IMREAD_GRAYSCALE)
            gray_images.append(img_gray)
            img_color = cv2.imread(frames_folder + '/' + file)
            images.append(img_color)

    img_bin = []
    for image in gray_images:
        blur = cv2.GaussianBlur(image, (7,7), 0)
        t_img = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C,
                                      cv2.THRESH_BINARY_INV, 21, 9)
        img_bin.append(t_img)

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Creating Crops")

    image_paths = glob.glob(f'{frames_folder}/*.png')

    cropped_folder = os.path.join(curr_dir, f"cropped_{task_id}")
    os.makedirs(cropped_folder, exist_ok=True)

    image_paths = sorted(image_paths, key=extract_number_f)
    #print(image_paths)
    for i, img_path in enumerate(image_paths):  
        #print(i, img_path)
        img = cv2.imread(img_path)
        top_edge, bottom_edge = find_image_boundaries(img, light_background=False)
        cropped_img = img[top_edge:bottom_edge + 1, :]
        cv2.imwrite(f'{cropped_folder}/cropped_image_{i+1}.png', cropped_img)

    cropped_image_paths = glob.glob(f'{cropped_folder}/cropped_*.png')

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - First-pass filtering for duplication removal")

    image_hashes = {}
    for img_path in cropped_image_paths:
        hash_val = calculate_image_hash(img_path)
        if hash_val in image_hashes:
            image_hashes[hash_val].append(img_path)
        else:
            image_hashes[hash_val] = [img_path]

    for hash_value, paths in image_hashes.items():
        if len(paths) > 1:
            for path_to_delete in paths[1:]:
                try:
                    os.remove(path_to_delete)
                    #print(f"Deleted {path_to_delete}")
                except OSError as e:
                    print(f"Error deleting {path_to_delete}: {e.strerror}")

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Deleting images that are too small")
    cropped_image_paths_2nd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')
    for img_path in cropped_image_paths_2nd_iteration:
        img_cv = cv2.imread(img_path)
        if img_cv is None:
            raise FileNotFoundError(f"Could not load image {img_path}")
        height, width = img_cv.shape[:2]
        area = width * height
        if area <= 800000:
            os.remove(img_path)
            #print(f"Deleted {img_path} as its area ({area} pixels) is <= 800000.")

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Calculating similarity between images")

    cropped_image_paths_3rd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')
    sorted_image_files = sorted(cropped_image_paths_3rd_iteration, key=extract_number_c)

    similarities = calculate_similarities_for_pairs(sorted_image_files, model, preprocess)
    image_groups = group_images_by_similarity(sorted_image_files, similarities)

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Saving PNGs and GIFs")
    final_image_list = []
    process_image_groups(image_groups, images_folder, final_image_list, s3_client, task_id, username)

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Done")

    task_metadata.status = 'COMPLETED'
    task_metadata.completed_at = timezone.now()
    task_metadata.duration = time.time() - start_time
    task_metadata.number_of_images = len(final_image_list) 
    task_metadata.video_length = get_video_length(file_path)  
    task_metadata.save()

    # Cleanup
    shutil.rmtree(cropped_folder)
    shutil.rmtree(frames_folder)
    shutil.rmtree(images_folder)


def extract_frames(video_path, output_folder, frame_rate=2):
    print('from extract_frames function: ' + video_path)
    command = [
        'ffmpeg',
        '-i', video_path,
        '-vf', f'fps={frame_rate}',
        f'{output_folder}/frame_%04d.png'
    ]
    subprocess.run(command)


def find_image_boundaries(image, threshold=10, light_background=True):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    middle_row = gray.shape[0] // 2

    if light_background:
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
        hash_val = imagehash.phash(img)
    return hash_val


def extract_number_c(filename):
    # Match "cropped_image_####.png" anywhere in the string
    match = re.search(r'cropped_image_(\d+)\.png$', filename)
    if match:
        return int(match.group(1))
    return 0

def extract_number_f(filename):
    # Match something like "frame_####.png" anywhere in the string
    match = re.search(r'frame_(\d+)\.png$', filename)
    if match:
        return int(match.group(1))
    return 0

def crop_to_smallest_common_size(image_filenames):
    min_height = float('inf')
    min_width = float('inf')
    images = []

    for filename in image_filenames:
        img = Image.open(filename)
        images.append(img)
        min_width, min_height = min(min_width, img.width), min(min_height, img.height)

    cropped_images = []
    for img in images:
        top = (img.height - min_height) // 2
        left = (img.width - min_width) // 2
        cropped_img = img.crop((left, top, left + min_width, top + min_height))
        cropped_images.append(cropped_img)

    return cropped_images


def get_feature_vector(image_path, model, preprocess):
    image = Image.open(image_path)
    image = preprocess(image).unsqueeze(0)
    with torch.no_grad():
        features = model(image)
    return features.squeeze().numpy()


def calculate_similarity(image_path1, image_path2, model, preprocess):
    feature_vector1 = get_feature_vector(image_path1, model, preprocess)
    feature_vector2 = get_feature_vector(image_path2, model, preprocess)

    similarity = torch.nn.functional.cosine_similarity(
        torch.tensor(feature_vector1).unsqueeze(0),
        torch.tensor(feature_vector2).unsqueeze(0)
    )
    return similarity.item()


def calculate_similarities_for_pairs(image_paths_array, model, preprocess):
    similarities = []
    for i in range(len(image_paths_array) - 1):
        img_path1 = image_paths_array[i]
        img_path2 = image_paths_array[i + 1]
        similarity = calculate_similarity(img_path1, img_path2, model, preprocess)
        similarities.append(similarity)
    return similarities


def group_images_by_similarity(image_paths_array, similarities, threshold=0.80):
    groups = []
    current_group = [image_paths_array[0]]
    for i, similarity in enumerate(similarities):
        if similarity > threshold:
            current_group.append(image_paths_array[i + 1])
        else:
            groups.append(current_group)
            current_group = [image_paths_array[i + 1]]
    if current_group:
        groups.append(current_group)
    return groups


def process_image_groups(image_groups, output_folder, final_image_list, s3_client, task_id, username):
    try:
        for index, group in enumerate(image_groups):
            if len(group) > 3:
                # Handle GIF case
                cropped_images = crop_to_smallest_common_size(group)
                
                # removed this for gif -> png:
                # first_image = cropped_images[0]

                # added this for gif -> png:
                middle_idx = len(cropped_images) // 2
                first_image = cropped_images[middle_idx]  # median as first frame

                output_gif_path = f'{output_folder}/{task_id}-{index+1}.gif'
                image_name = f'{task_id}-{index+1}'

                # The rest of the frames for the GIF:
                # added this for gif -> png:
                # Swap so the median is the “first” in the list
                cropped_images[middle_idx], cropped_images[0] = cropped_images[0], cropped_images[middle_idx]

                first_image.save(
                    output_gif_path, 
                    save_all=True, 
                    append_images=cropped_images[1:], 
                    duration=200, 
                    loop=0
                )
                
                if settings.IS_PRODUCTION:
                    s3_client.upload_file(
                        output_gif_path, 
                        s3_bucket_name, 
                        image_name, 
                        ExtraArgs={'ACL': 'public-read','ContentType': 'image/gif'}
                    )
                    image_url = f"https://{s3_bucket_name}.s3.{aws_region_name}.amazonaws.com/{image_name}"
                else:
                    image_url = output_gif_path

                user_image = UserImage.objects.create(
                    user=User.objects.get(username=username),
                    scroll_session=TaskMetadata.objects.get(task_id=task_id),
                    image_url=image_url,
                )
                final_image_list.append(output_gif_path)

            else:
                # Handle PNG case

                # removed this for gif -> png:
                # first_image_path = group[0]
                # image = Image.open(first_image_path)

                # added this for gif -> png:
                middle_idx = len(group) // 2
                representative_path = group[middle_idx]
                image = Image.open(representative_path)
                # end of additions

                output_png_path = f'{output_folder}/{task_id}-{index+1}.png'
                image_name = f'{task_id}-{index+1}'
                image.save(output_png_path)
                
                if settings.IS_PRODUCTION:
                    s3_client.upload_file(
                        output_png_path, 
                        s3_bucket_name, 
                        image_name,
                        ExtraArgs={'ACL': 'public-read', 'ContentType': 'image/png'}
                    )
                    image_url = f"https://{s3_bucket_name}.s3.{aws_region_name}.amazonaws.com/{image_name}"
                else:
                    image_url = output_png_path

                user_image = UserImage.objects.create(
                    user=User.objects.get(username=username),
                    scroll_session=TaskMetadata.objects.get(task_id=task_id),
                    image_url=image_url,
                )
                final_image_list.append(output_png_path)

        # Save final image list
        df = pd.DataFrame(final_image_list, columns=['image_path'])
        df.to_csv(output_folder + '/final_images.csv')

    except Exception as e:
        print(f"Error processing images: {str(e)}")
        raise


def get_video_length(file_path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", 
         "-show_entries", "format=duration", 
         "-of", "default=noprint_wrappers=1:nokey=1", 
         file_path],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    print('I AM IN GET_VIDEO LENGTH AND THE RESULT IS:')
    print(result)
    print('stderr:', result.stderr)
    
    if result.returncode != 0:
        raise RuntimeError(f"ffprobe error: {result.stderr.strip()}")
    
    return float(result.stdout.strip())
