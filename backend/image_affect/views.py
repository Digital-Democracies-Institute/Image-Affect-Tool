from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import UserImage, ImageAffect
from instagram_scroll.models import TaskMetadata
from .serializers import UserImageSerializer, TaskMetadataPreviewSerializer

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
                "image_url": img.image_url,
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
        return Response({'images': list(image_urls)})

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