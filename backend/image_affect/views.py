from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
from .models import UserImage, ImageAffect
from instagram_scroll.models import TaskMetadata
from .serializers import UserImageSerializer, TaskMetadataPreviewSerializer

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