import csv
import hashlib
import io
import os
import tempfile
import zipfile

import requests
from PIL import Image
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.conf import settings
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import UserImage, ImageAffect
from . import object_storage
from instagram_scroll.models import TaskMetadata
from instagram_scroll.constants import FRAME_RATE
from .serializers import UserImageSerializer, TaskMetadataPreviewSerializer, ImageAffectSerializer

AFFECT_LIST = [
    "Hopeful",
    "Happy",
    "Fearful",
    "Bored",
    "Sad",
    "Disgusted",
    "Angry",
    "Interested"
]

GRANULAR_AFFECTS = [
    [
        # Hopeful
        'Merry','Glad','Optimistic','Trusting','Eager','Confident','Inspired','Assured','Determined','Passionate'
    ],
    [
        # Happy
        'Content','Pleased','Cheerful','Serene','Upbeat','Joyful','Blissful','Jubilant','Thrilled','Ecstatic'
    ],
    [
        # Fearful
        'Apprehensive','Hesitant','Uncomfortable','Uneasy','Nervous','Anxious','Worried','Distressed','Scared','Horrified','Terrorized'
    ],
    [
        # Bored
        'Inattentive','Indifferent','Dissatisfied','Grumpy','Apathetic','Frustrated','Tired','Detached','Alienated','Disillusioned'
    ],
    [
        # Sad
        'Low','Glum','Troubled','Lonely','Morose','Heavy-hearted','Hurting','Depressed','Dejected','Heartbroken'
    ],
    [
        # Disgusted
        'Squeamish','Grossed Out','Disgruntled','Fed Up','Sick','Scandalized','Contemptuous','Repulsed','Apalled','Loathing'
    ],
    [
        # Angry
        'Irritated','Displeased','Annoyed','Exasperated','Aggravated','Indignant','Outraged','Irate','Furious','Enraged'
    ],
    [
        # Interested
        'Aware','Stirred','Moved','Enticed','Attracted','Fascinated','Keen','Captivated','Absorbed','Obsessed'
    ]
]

# Helper function to identify major vs. granular
def get_major_and_granular(emotion: str):
    """
    If 'emotion' is exactly one of the 8 major affects, then it's both major and granular.
    Otherwise, find which sublist in GRANULAR_AFFECTS contains it, 
    and the corresponding AFFECT_LIST item is the 'majoraffect'.
    """
    # if it matches a major affect directly
    if emotion in AFFECT_LIST:
        return emotion, emotion  # same for both

    # Otherwise, search the sublists
    for major_idx, sublist in enumerate(GRANULAR_AFFECTS):
        if emotion in sublist:
            return AFFECT_LIST[major_idx], emotion
    # fallback if not found
    return ("Unknown", emotion)

class ImagesDetailExtraAPI(APIView):
    """
    Returns:
    {
      "usercolors": { ... },
      "images": [ ... array of images with affects ... ]
    }
    Where each 'affect' includes 'majoraffect' and 'granularaffect'.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        session = get_object_or_404(
            TaskMetadata,
            task_id=task_id,
            username=request.user.username
        )
        images = session.images.all().order_by('id')  # or any sort order

        # Hard-coded usercolors (for now)
        usercolors = {
            "Hopeful": "#9DF64C",
            "Happy": "#25B015",
            "Fearful": "#74F9FB",
            "Bored": "#1B3CF1",
            "Sad": "#7214F1",
            "Disgusted": "#E532BE",
            "Angry": "#E93323",
            "Interested": "#F0C442"
        }

        # Build our custom response
        images_list = []
        for img in images:
            # Serializing the basic image fields
            img_data = {
                "id": img.id,
                "image_url": object_storage.signed_url(img.image_url),
                "affects_cache": img.affects_cache,  # or you can transform if needed
                "created_at": img.created_at.isoformat(),
                "modified_at": img.modified_at.isoformat(),
            }

            # Build the 'affects' array with 'majoraffect' + 'granularaffect'
            affects_qs = img.affects.all()
            affects_list = []
            for aff in affects_qs:
                major, granular = get_major_and_granular(aff.emotion)

                aff_data = {
                    "id": aff.id,
                    "granularaffect": aff.emotion,  # or 'granular'
                    "majoraffect": major,
                    "percentage": aff.percentage,
                    "x": aff.x,
                    "y": aff.y,
                    "path_data": aff.path_data
                }
                affects_list.append(aff_data)

            img_data["affects"] = affects_list
            images_list.append(img_data)

        response_data = {
            "usercolors": usercolors,
            "images": images_list
        }
        return Response(response_data)



class ScrollSessionsPreviewAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get all scroll sessions with preview images for the authenticated user"""
        sessions = TaskMetadata.objects.filter(
            username=request.user.username
        ).order_by('-created_at')
        
        serializer = TaskMetadataPreviewSerializer(sessions, many=True)
        return Response(serializer.data)

class DeleteScrollSessionAPI(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, task_id):
        """Delete a scroll session and all associated images"""
        session = get_object_or_404(
            TaskMetadata, 
            task_id=task_id, 
            username=request.user.username
        )
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

EXPORT_README = """Scroll session {task_id}
Uploaded {uploaded} UTC by {username}; video length {video_length}; {count} images.
Exported {exported} UTC.

images/          the images, in the order the app shows them
images.csv       one row per image; "file" is the image's path inside this folder
affects.csv      one row per affect a participant placed on an image

images.csv columns
  file                 path of the image in this folder
  image_id             the image's id in the archiver
  order                position in the session as the app shows it. When the person scrolled
                       back to a post, this can differ from viewing order, and the same post can
                       appear twice (with near-identical phash); sort by first_seen_seconds for
                       viewing order
  duration_seconds     approximate time the image was on screen (see below)
  first_seen_seconds   time in the video when the image first appears
  last_seen_seconds    time in the video when the image last appears
  phash                perceptual hash (imagehash.phash, 64 bits as hex); similar-looking
                       images have hashes that differ in few bits, which helps match the same
                       post across participants
  sha256               SHA-256 of the image file (exact identity)
  affects              the affects on this image, "Granular (Major) percentage", separated by "; "

affects.csv columns
  file, image_id       which image (as in images.csv)
  major_affect         one of Hopeful, Happy, Fearful, Bored, Sad, Disgusted, Angry, Interested
  affect               the word chosen (the major affect itself or one of its granular words)
  percentage, x, y     as stored by the app (strength, and position on the affect canvas)

How the on-screen time is estimated
  The video is sampled at {frame_rate} frames per second, so each frame stands for
  {frame_seconds} s. Identical-looking frames are deleted during processing and similar
  consecutive frames are grouped into one image; the archiver keeps track of which frames each
  saved image stands for. duration_seconds = number of those frames / {frame_rate}. Time the
  person spent on an image counts even if they scrolled away and came back, so
  last_seen - first_seen can be longer than duration_seconds. Frames taken mid-scroll count
  towards the image they mostly show (or towards none, if too little of an image was on
  screen), so the durations add up to at most the video length, and each image's time
  includes part of the scrolling before and after it. It is an approximation: in one test
  video with short scrolls, each visit came out a few tenths of a second longer than the
  time the image was held still.
  Images processed before this was added have no frame map; their duration columns are empty.
"""


def _image_bytes(url):
    """The stored PNG for an image URL, or None if the file no longer exists."""
    if object_storage.is_stored_here(url):
        resp = requests.get(object_storage.signed_url(url), timeout=60)
        if resp.status_code == 404:
            return None
        resp.raise_for_status()
        return resp.content
    # Development setups store a local path under MEDIA_ROOT
    path = os.path.realpath(url)
    if path.startswith(os.path.realpath(settings.MEDIA_ROOT) + os.sep) and os.path.isfile(path):
        with open(path, "rb") as fh:
            return fh.read()
    return None


def _csv_bytes(header, rows):
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(header)
    writer.writerows(rows)
    return out.getvalue().encode("utf-8")


class ExportScrollSessionAPI(APIView):
    """Download one of your scroll sessions as a zip: the images plus images.csv and affects.csv,
    which refer to the images by their file name in the zip, and a README.txt."""
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        import imagehash  # imported here so the web server does not load it (and scipy) at startup

        session = get_object_or_404(TaskMetadata, task_id=task_id, username=request.user.username)
        images = list(session.images.order_by("id").prefetch_related("affects"))
        folder = f"scroll-session-{session.created_at:%Y-%m-%d}-{task_id[:8]}"
        width = max(3, len(str(len(images))))

        image_rows, affect_rows = [], []
        # PNGs are already compressed, so the zip only stores them. Spills to disk above 32 MB.
        buffer = tempfile.SpooledTemporaryFile(max_size=32 * 1024 * 1024)
        with zipfile.ZipFile(buffer, "w", zipfile.ZIP_STORED) as zf:
            for order, img in enumerate(images, start=1):
                data = _image_bytes(img.image_url)
                if data is None:
                    file_name, phash, sha256 = "", "", ""
                else:
                    file_name = f"images/{order:0{width}d}.png"
                    zf.writestr(f"{folder}/{file_name}", data)
                    with Image.open(io.BytesIO(data)) as pic:
                        phash = str(imagehash.phash(pic))
                    sha256 = hashlib.sha256(data).hexdigest()

                affects = sorted(img.affects.all(), key=lambda a: (-a.percentage, a.emotion))
                summary = []
                for aff in affects:
                    major, granular = get_major_and_granular(aff.emotion)
                    summary.append(f"{granular} ({major}) {aff.percentage:g}")
                    affect_rows.append([file_name, img.id, major, granular, aff.percentage, aff.x, aff.y])

                image_rows.append([
                    file_name, img.id, order,
                    img.duration_seconds, img.first_seen_seconds, img.last_seen_seconds,
                    phash, sha256, "; ".join(summary),
                ])

            zf.writestr(f"{folder}/images.csv", _csv_bytes(
                ["file", "image_id", "order", "duration_seconds", "first_seen_seconds",
                 "last_seen_seconds", "phash", "sha256", "affects"],
                image_rows,
            ))
            zf.writestr(f"{folder}/affects.csv", _csv_bytes(
                ["file", "image_id", "major_affect", "affect", "percentage", "x", "y"],
                affect_rows,
            ))
            zf.writestr(f"{folder}/README.txt", EXPORT_README.format(
                task_id=task_id,
                uploaded=f"{session.created_at:%Y-%m-%d %H:%M}",
                username=session.username,
                video_length=f"{session.video_length:.1f} s" if session.video_length else "unknown",
                count=len(images),
                exported=f"{timezone.now():%Y-%m-%d %H:%M}",
                frame_rate=FRAME_RATE,
                frame_seconds=f"{1 / FRAME_RATE:g}",
            ))

        buffer.seek(0)
        return FileResponse(
            buffer, as_attachment=True, filename=f"{folder}.zip", content_type="application/zip"
        )


class ImagesWallAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        """Get array of image URLs for a scroll session"""
        session = get_object_or_404(
            TaskMetadata, 
            task_id=task_id, 
            username=request.user.username
        )
        image_urls = session.images.values_list('image_url', flat=True)
        return Response({'images': [object_storage.signed_url(url) for url in image_urls]})

class ImagesDetailAPI(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, task_id):
        """Get detailed image information including affects for a scroll session"""
        session = get_object_or_404(
            TaskMetadata, 
            task_id=task_id, 
            username=request.user.username
        )
        images = session.images.all()
        serializer = UserImageSerializer(images, many=True)
        return Response(serializer.data)

class DeleteImageAPI(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, image_id):
        """Delete a specific image"""
        image = get_object_or_404(
            UserImage, 
            id=image_id, 
            user=request.user
        )
        image.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

class SaveAffectPathView(APIView):
    """Saves the drag path data for an affect"""
    permission_classes = [IsAuthenticated]

    def post(self, request, affect_id):
        affect = get_object_or_404(ImageAffect, id=affect_id, image__user=request.user)
        path_data = request.data.get('path_data')
        
        if not path_data:
            return Response(
                {'error': 'No path data provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        affect.path_data = path_data
        affect.save()
        
        return Response({'message': 'Path data saved successfully'})

class GetImageAffectsView(APIView):
    """Gets all affects for an image"""
    permission_classes = [IsAuthenticated]

    def get(self, request, image_id):
        user_image = get_object_or_404(UserImage, id=image_id, user=request.user)
        affects = ImageAffect.objects.filter(image=user_image)
        serializer = ImageAffectSerializer(affects, many=True)
        return Response(serializer.data)



class UpdateImageAffectsView(APIView):
    """Updates the affects_cache and creates/updates ImageAffect records for an image"""
    permission_classes = [IsAuthenticated]

    def post(self, request, image_id):
        user_image = get_object_or_404(UserImage, id=image_id, user=request.user)
        affects_data = request.data.get('affects', [])
        
        # Update affects_cache
        affects_cache = {}
        for affect in affects_data:
            affects_cache[affect['emotion']] = {  # Changed from affect['affects'] to affect['emotion']
                'percentage': affect.get('percentage', 0),
                'x': affect.get('x', 0),
                'y': affect.get('y', 0)
            }
        
        user_image.affects_cache = affects_cache
        user_image.save()

        # Update or create ImageAffect records
        for affect_data in affects_data:
            ImageAffect.objects.update_or_create(
                image=user_image,
                emotion=affect_data['emotion'],  # Changed from affects to emotion
                defaults={
                    'percentage': affect_data.get('percentage', 0),
                    'x': affect_data.get('x', 0),
                    'y': affect_data.get('y', 0),
                    'path_data': affect_data.get('path_data', None)
                }
            )
        
        return Response({'message': 'Affects updated successfully'})


class SaveAffectPathView(APIView):
    """Saves the drag path data for an affect"""
    permission_classes = [IsAuthenticated]

    def post(self, request, affect_id):
        affect = get_object_or_404(ImageAffect, id=affect_id, image__user=request.user)
        path_data = request.data.get('path_data')
        
        if not path_data:
            return Response(
                {'error': 'No path data provided'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        affect.path_data = path_data
        affect.save()
        
        return Response({'message': 'Path data saved successfully'})

class GetImageAffectsView(APIView):
    """Gets all affects for an image"""
    permission_classes = [IsAuthenticated]

    def get(self, request, image_id):
        user_image = get_object_or_404(UserImage, id=image_id, user=request.user)
        affects = ImageAffect.objects.filter(image=user_image)
        serializer = ImageAffectSerializer(affects, many=True)
        return Response(serializer.data)