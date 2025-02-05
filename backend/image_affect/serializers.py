from rest_framework import serializers
from .models import UserImage, ImageAffect
from instagram_scroll.models import TaskMetadata

class ImageAffectSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImageAffect
        fields = ['id', 'emotion', 'percentage', 'x', 'y', 'path_data']

class UserImageSerializer(serializers.ModelSerializer):
    affects = ImageAffectSerializer(many=True, read_only=True)
    
    class Meta:
        model = UserImage
        fields = ['id', 'image_url', 'affects_cache', 'affects', 'created_at', 'modified_at']

class TaskMetadataPreviewSerializer(serializers.ModelSerializer):
    preview_images = serializers.SerializerMethodField()
    
    class Meta:
        model = TaskMetadata
        fields = ['task_id', 'username', 'status', 'created_at', 'completed_at', 'preview_images']
    
    def get_preview_images(self, obj):
        # Get first 4 images
        preview_images = obj.images.all()[:4].values_list('image_url', flat=True)
        return list(preview_images)