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