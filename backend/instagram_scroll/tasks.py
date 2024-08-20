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

from .models import TaskMetadata

# Set the start method for multiprocessing to 'spawn'
multiprocessing.set_start_method('spawn', force=True)

load_dotenv()

aws_access_key_id = os.getenv('aws_access_key_id')
aws_secret_access_key = os.getenv('aws_secret_access_key')
s3_bucket_name = os.getenv('s3_bucket_name')
aws_region_name = os.getenv('aws_region_name')

db_username = os.getenv('db_username')
db_password = os.getenv('db_password')
db_name = os.getenv('db_name')
db_host = os.getenv('db_host')
port = os.getenv('port')



@shared_task(bind=True)
def process_video(self, file_path, username):
    # Save the uploaded file locally for processing

    task_id = self.request.id
    print('processing for',username )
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
    
    # Process the video as needed
    # (Insert the video processing code here, e.g., extract_frames, etc.)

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

    # Directory setup
    curr_dir = os.getcwd()
    print(curr_dir)
    frames_folder = os.path.join(curr_dir, f"frames_{task_id}")
    images_folder = os.path.join(curr_dir, f"images_{task_id}")

    os.makedirs(frames_folder, exist_ok=True)
    os.makedirs(images_folder, exist_ok=True)

    # print("printing the output folder: " + output_folder)
    # print(images_folder)

    # Extract frames from video
    extract_frames(local_video_path, frames_folder, frame_rate=10)

    file_list = os.listdir(frames_folder)

    #print(f"printing file list length: {len(file_list)}")

    gray_images = []
    images = []
    for file in file_list:
        # print(f"filename {file}")
        if "jpg" in file or "JPG" in file or "png" in file or "PNG" in file:
            img = cv2.imread(frames_folder + '/' + file, cv2.IMREAD_GRAYSCALE)
            gray_images.append(img)
            img = cv2.imread(frames_folder + '/'+ file)
            images.append(img)

    img_bin = []

    for image in gray_images:
        blur = cv2.GaussianBlur(image,(7,7),0)
        #grab each image based on threshold
        t_img = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 21 , 9)
        img_bin.append(t_img)

    #      Creating Crops
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Creating Crops")

    image_paths = glob.glob(f'{frames_folder}/*.png')

    cropped_folder = os.path.join(curr_dir, f"cropped_{task_id}")
    os.makedirs(cropped_folder, exist_ok=True)

    # cropped_images = []
    image_paths = sorted(image_paths,key=extract_number_f)
    print(image_paths)
    for i, img_path in enumerate(image_paths):  
        print(i,img_path)
    #for i, img in enumerate(images):
        # Read the image
        img = cv2.imread(img_path)
        
        # Find the top and bottom edges of the non-black area
        top_edge, bottom_edge = find_image_boundaries(img,light_background=False)
        
        # Crop the image using the identified edges
        cropped_img = img[top_edge:bottom_edge + 1, :]
        
        # Save or process the cropped image
        cv2.imwrite(f'{cropped_folder}/cropped_image_{i+1}.png', cropped_img)
        # cropped_images.append(cropped_img)

    cropped_image_paths = glob.glob(f'{cropped_folder}/cropped_*.png')

    #      First-pass Filtering via Hasing for Cheap Duplication Removal
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - First-pass filtering for duplication removal")

    image_hashes = {}
    for img_path in cropped_image_paths:
        hash = calculate_image_hash(img_path)
        if hash in image_hashes:
            image_hashes[hash].append(img_path)
        else:
            image_hashes[hash] = [img_path]

    for hash_value, paths in image_hashes.items():
        if len(paths) > 1:
            # Keep the first path and remove the rest
            for path_to_delete in paths[1:]:
                try:
                    os.remove(path_to_delete)
                    print(f"Deleted {path_to_delete}")
                except OSError as e:
                    print(f"Error deleting {path_to_delete}: {e.strerror}")

    #      Deleting images that are too small (mistaken crops)
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Deleting images that are too small")
    cropped_image_paths_2nd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')

    for img_path in cropped_image_paths_2nd_iteration:
        # Load the image using OpenCV
        img = cv2.imread(img_path)
            
        # Check if the image was successfully loaded
        if img is None:
            raise FileNotFoundError(f"Could not load image {img_path}")
            
        # Get image dimensions
        height, width = img.shape[:2]
            
        # Calculate the area
        area = width * height
        
        # Check if the area is less than or equal to 800000 pixels
        if area <= 800000:
            # If yes, delete the file
            os.remove(img_path)
            print(f"Deleted {img_path} as its area ({area} pixels) is less than or equal to 800000 pixels.")
            
    #     Calculating similarity between images for video versus image detection (for gif creation)
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Calculating similarity between images")

    cropped_image_paths_3rd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')
    sorted_image_files = sorted(cropped_image_paths_3rd_iteration, key=extract_number_c)

    similarities = calculate_similarities_for_pairs(sorted_image_files, model, preprocess)
    image_groups = group_images_by_similarity(sorted_image_files, similarities)

    #      Using the ordered image clumps to create GIFs if size >3, otherwise save as png
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Saving PNGs and GIFs")
    # output_folder = "images"
    final_image_list = []
    process_image_groups(image_groups, images_folder, final_image_list,s3_client,task_id,username)



    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Done")

    task_metadata.status = 'COMPLETED'
    task_metadata.completed_at = timezone.now()
    task_metadata.duration = time.time() - start_time
    task_metadata.number_of_images = len(final_image_list) 
    task_metadata.video_length = get_video_length(file_path)  
    task_metadata.save()

    ## Cleanup
    # shutil.rmtree(cropped_folder)
    # shutil.rmtree(frames_folder)

    shutil.rmtree(cropped_folder)
    shutil.rmtree(frames_folder)
    shutil.rmtree(images_folder)

    # save all videos from june 6th workshop as more examples to use for further improvements
    #media_folder = os.path.join(curr_dir, "media")
    #shutil.rmtree(media_folder)



@shared_task
def download_and_process_video(filename):
    base_url = "https://object-arbutus.cloud.computecanada.ca/rpp_whkchun_stream1/personaAgnosticScraper_TestRecordings/"
    file_url = f"{base_url}{filename}.mp4"
    local_video_path = f"{filename}.mp4"

    response = requests.get(file_url)
    with open(local_video_path, 'wb') as f:
        f.write(response.content)
    
    print(f"Downloaded {local_video_path}")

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

    # Directory setup
    curr_dir = os.getcwd()
    frames_folder = os.path.join(curr_dir, "frames")
    images_folder = os.path.join(curr_dir, "images")
    os.makedirs(frames_folder, exist_ok=True)
    os.makedirs(images_folder, exist_ok=True)

    # print("printing the output folder: " + output_folder)
    # print(images_folder)

    # Extract frames from video
    extract_frames(local_video_path, frames_folder, frame_rate=10)

    file_list = os.listdir(frames_folder)

    print(f"printing file list length: {len(file_list)}")

    gray_images = []
    images = []
    for file in file_list:
        # print(f"filename {file}")
        if "jpg" in file or "JPG" in file or "png" in file or "PNG" in file:
            img = cv2.imread(frames_folder + '/' + file, cv2.IMREAD_GRAYSCALE)
            gray_images.append(img)
            img = cv2.imread(frames_folder + '/'+ file)
            images.append(img)

    img_bin = []

    for image in gray_images:
        blur = cv2.GaussianBlur(image,(7,7),0)
        #grab each image based on threshold
        t_img = cv2.adaptiveThreshold(blur, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 21 , 9)
        img_bin.append(t_img)

    #      Creating Crops
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Creating Crops")

    image_paths = glob.glob('*.png')

    cropped_folder = os.path.join(curr_dir, "cropped")
    os.makedirs(cropped_folder, exist_ok=True)

    # cropped_images = []

    # for i, img_path in enumerate(image_paths):  
    for i, img in enumerate(images):
        # Read the image
        # img = cv2.imread(img_path)
        
        # Find the top and bottom edges of the non-black area
        top_edge, bottom_edge = find_image_boundaries(img,light_background=False)
        
        # Crop the image using the identified edges
        cropped_img = img[top_edge:bottom_edge + 1, :]
        
        # Save or process the cropped image
        cv2.imwrite(f'{cropped_folder}/cropped_image_{i+1}.png', cropped_img)
        # cropped_images.append(cropped_img)

    cropped_image_paths = glob.glob(f'{cropped_folder}/cropped_*.png')

    #      First-pass Filtering via Hasing for Cheap Duplication Removal
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - First-pass filtering for duplication removal")

    image_hashes = {}
    for img_path in cropped_image_paths:
        hash = calculate_image_hash(img_path)
        if hash in image_hashes:
            image_hashes[hash].append(img_path)
        else:
            image_hashes[hash] = [img_path]

    for hash_value, paths in image_hashes.items():
        if len(paths) > 1:
            # Keep the first path and remove the rest
            for path_to_delete in paths[1:]:
                try:
                    os.remove(path_to_delete)
                    print(f"Deleted {path_to_delete}")
                except OSError as e:
                    print(f"Error deleting {path_to_delete}: {e.strerror}")

    #      Deleting images that are too small (mistaken crops)
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Deleting images that are too small")
    cropped_image_paths_2nd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')

    for img_path in cropped_image_paths_2nd_iteration:
        # Load the image using OpenCV
        img = cv2.imread(img_path)
            
        # Check if the image was successfully loaded
        if img is None:
            raise FileNotFoundError(f"Could not load image {img_path}")
            
        # Get image dimensions
        height, width = img.shape[:2]
            
        # Calculate the area
        area = width * height
        
        # Check if the area is less than or equal to 800000 pixels
        if area <= 800000:
            # If yes, delete the file
            os.remove(img_path)
            print(f"Deleted {img_path} as its area ({area} pixels) is less than or equal to 800000 pixels.")
            
    #     Calculating similarity between images for video versus image detection (for gif creation)
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Calculating similarity between images")

    cropped_image_paths_3rd_iteration = glob.glob(f'{cropped_folder}/cropped_*.png')
    sorted_image_files = sorted(cropped_image_paths_3rd_iteration, key=extract_number_c)

    similarities = calculate_similarities_for_pairs(sorted_image_files, model, preprocess)
    image_groups = group_images_by_similarity(sorted_image_files, similarities)

    #      Using the ordered image clumps to create GIFs if size >3, otherwise save as png
    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Saving PNGs and GIFs")
    # output_folder = images_folder
    final_image_list = []
    process_image_groups(image_groups, images_folder, final_image_list)

    print(f"{datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')} - Done")
    
    print(f"Downloaded and processed {filename}.mp4")

    ## Cleanup
    shutil.rmtree(cropped_folder)
    shutil.rmtree(frames_folder)
    shutil.rmtree(images_folder)




# Helper functions


def extract_frames(video_path, output_folder, frame_rate=2):
    """
    Extracts frames from a video using ffmpeg.

    :param video_path: Path to the video file.
    :param output_folder: Folder where the extracted images will be saved.
    :param frame_rate: Number of frames to extract per second.
    """
    print('from extract_frames function: ' + video_path)
    command = [
        'ffmpeg',
        '-i', video_path,  # Input file
        '-vf', f'fps={frame_rate}',  # Frame rate for extraction
        f'{output_folder}/frame_%04d.png'  # Output file pattern
    ]
    subprocess.run(command)


def find_image_boundaries(image, threshold=10, light_background=True):
    # Convert to grayscale
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # Find the middle row index
    middle_row = gray.shape[0] // 2
    
    if light_background:
        # For images with a light background, we look for the first row that is darker than the threshold
        # Find the top edge by scanning upwards from the middle
        for top_edge in range(middle_row, -1, -1):
            if np.all(gray[top_edge] > 245):
                break
        else:
            # If we don't find a boundary, we'll assume it's the start of the image
            top_edge = 0
        
        # Find the bottom edge by scanning downwards from the middle
        for bottom_edge in range(middle_row, gray.shape[0]):
            if np.all(gray[bottom_edge] > 245):
                break
        else:
            # If we don't find a boundary, we'll assume it's the end of the image
            bottom_edge = gray.shape[0] - 1
    else:
        # Find the top edge by scanning upwards from the middle
        for top_edge in range(middle_row, -1, -1):
            if np.all(gray[top_edge] <= threshold):
                break
        else:
            # If we don't find a boundary, we'll assume it's the start of the image
            top_edge = 0
        
        # Find the bottom edge by scanning downwards from the middle
        for bottom_edge in range(middle_row, gray.shape[0]):
            if np.all(gray[bottom_edge] <= threshold):
                break
        else:
            # If we don't find a boundary, we'll assume it's the end of the image
            bottom_edge = gray.shape[0] - 1
    
    return top_edge, bottom_edge


def calculate_image_hash(image_path):
    with Image.open(image_path) as img:
        hash = imagehash.phash(img)
    return hash

# Custom sort key function that extracts the numerical part of each filename
def extract_number_c(filename):
    # Extract numerical part from the filename using regular expression
    # This will match one or more digits (\d+) following 'cropped_image_'
    match = re.search(r'cropped/cropped_image_(\d+).png', filename)
    if match:
        return int(match.group(1))
    return 0  # In case there's no match, return 0

# Custom sort key function that extracts the numerical part of each filename
def extract_number_f(filename):
    # Extract numerical part from the filename using regular expression
    # This will match one or more digits (\d+) following 'cropped_image_'
    match = re.search(r'frames/frame_(\d+).png', filename)
    if match:
        return int(match.group(1))
    return 0  # In case there's no match, return 0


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
    """Extracts the feature vector for an image given a model and preprocessing pipeline."""
    # Load and preprocess the image
    image = Image.open(image_path)
    image = preprocess(image).unsqueeze(0)  # Add a batch dimension

    # Extract features
    with torch.no_grad():
        features = model(image)

    # Remove extra dimensions and convert to a numpy array
    return features.squeeze().numpy()

def calculate_similarity(image_path1, image_path2, model, preprocess):
    """Calculates the similarity between two images using a preloaded model and preprocessing steps."""
    # Get feature vectors for both images
    feature_vector1 = get_feature_vector(image_path1, model, preprocess)
    feature_vector2 = get_feature_vector(image_path2, model, preprocess)


    # Calculate similarity (e.g., using cosine similarity)
    similarity = torch.nn.functional.cosine_similarity(
        torch.tensor(feature_vector1).unsqueeze(0),
        torch.tensor(feature_vector2).unsqueeze(0)
    )
    
    return similarity.item()

def calculate_similarities_for_pairs(image_paths_array, model, preprocess):
    """Calculates the similarity between consecutive pairs of images in the given array and returns the similarity scores."""
    similarities = []
    for i in range(len(image_paths_array) - 1):
        img_path1 = image_paths_array[i]
        img_path2 = image_paths_array[i + 1]

        # Calculate the similarity between the consecutive images
        similarity = calculate_similarity(img_path1, img_path2, model, preprocess)
        similarities.append(similarity)
    
    return similarities

def group_images_by_similarity(image_paths_array, similarities, threshold=0.90):
    """Groups images based on their similarity scores."""
    groups = []
    current_group = [image_paths_array[0]]  # Start the first group with the first image

    for i, similarity in enumerate(similarities):
        if similarity > threshold:
            # If the similarity is above the threshold, add the next image to the current group
            current_group.append(image_paths_array[i + 1])
        else:
            # If the similarity is below the threshold, start a new group
            groups.append(current_group)
            current_group = [image_paths_array[i + 1]]
    
    # Add the last group to the list of groups if it's not empty
    if current_group:
        groups.append(current_group)
    
    return groups

def process_image_groups(image_groups, output_folder, final_image_list,s3_client,task_id, username):
    db_connection = None
    try:

        db_connection = psycopg2.connect(
            dbname=db_name,
            user=db_username,
            password=db_password,
            host=db_host,
            port=port
        )
        image_metadata = []

        for index, group in enumerate(image_groups):
            if len(group) > 3:
                # Crop images to the smallest common size and create a GIF
                cropped_images = crop_to_smallest_common_size(group)
                output_gif_path = f'{output_folder}/{task_id}-{index+1}.gif'
                image_name = f'{task_id}-{index+1}'
                first_image = cropped_images[0]
                first_image.save(output_gif_path, save_all=True, append_images=cropped_images[1:], duration=200, loop=0)
                print(f"GIF saved as {output_gif_path}")
                if settings.IS_PRODUCTION:
                    s3_client.upload_file(output_gif_path, s3_bucket_name, image_name, ExtraArgs={'ACL': 'public-read','ContentType': 'image/gif'})
                    image_url = f"https://{s3_bucket_name}.s3.{aws_region_name}.amazonaws.com/{image_name}"
                    print('saved as ', image_url)
                    image_metadata.append((username, image_url, None))

                final_image_list.append(output_gif_path)
            else:
                # Save the first image of the group as a PNG
                first_image_path = group[0]
                image = Image.open(first_image_path)
                output_png_path = f'{output_folder}/{task_id}-{index+1}.png'
                image_name = f'{task_id}-{index+1}'
                image.save(output_png_path)
                print(f"Image saved as {output_png_path}")
                if settings.IS_PRODUCTION:
                    s3_client.upload_file(output_png_path, s3_bucket_name, image_name, ExtraArgs={'ACL': 'public-read', 'ContentType': 'image/png'})
                    image_url = f"https://{s3_bucket_name}.s3.{aws_region_name}.amazonaws.com/{image_name}"
                    print('saved as ', image_url)
                    image_metadata.append((username, image_url, None))
                final_image_list.append(output_png_path)
                

        if image_metadata:
            insert_into_imageaffect(db_connection, image_metadata)
        
        df = pd.DataFrame(final_image_list, columns=['image_path'])
        df.to_csv(output_folder + '/final_images.csv')
    finally:
        if db_connection:
            db_connection.close()

def insert_into_imageaffect(connection, data):
    if settings.IS_PRODUCTION:
        try:
            cursor = connection.cursor()
            
            # insert data
            insert_query = """ INSERT INTO usr_img2 (username, imageurl, affects) VALUES %s RETURNING id; """
            execute_values(cursor, insert_query, data)
            new_ids = cursor.fetchall()
            
            # commit changes
            connection.commit()
            cursor.close()
            return new_ids

        except (Exception, psycopg2.DatabaseError) as error:
            print("Error while inserting data", error)

def get_video_length(file_path):

    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file_path],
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
