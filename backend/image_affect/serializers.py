from rest_framework import serializers
from .models import UserImage, ImageAffect
from . import object_storage
from instagram_scroll.models import TaskMetadata

class ImageAffectSerializer(serializers.ModelSerializer):
    class Meta:
        model = ImageAffect
        fields = ['id', 'emotion', 'percentage', 'x', 'y', 'path_data']

class UserImageSerializer(serializers.ModelSerializer):
    affects = ImageAffectSerializer(many=True, read_only=True)
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = UserImage
        fields = ['id', 'image_url', 'affects_cache', 'affects', 'created_at', 'modified_at']

    def get_image_url(self, obj):
        return object_storage.signed_url(obj.image_url)

class TaskMetadataPreviewSerializer(serializers.ModelSerializer):
    preview_images = serializers.SerializerMethodField()
    
    class Meta:
        model = TaskMetadata
        fields = ['task_id', 'username', 'status', 'created_at', 'completed_at', 'preview_images']
    
    def get_preview_images(self, obj):
        # Get first 4 images
        preview_images = obj.images.all()[:4].values_list('image_url', flat=True)
        return [object_storage.signed_url(url) for url in preview_images]