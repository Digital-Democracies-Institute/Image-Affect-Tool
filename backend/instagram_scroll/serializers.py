from rest_framework import serializers
from django.contrib.auth.models import User
from .models import TaskMetadata
from django.contrib.auth.password_validation import validate_password


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user

class TaskMetadataSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskMetadata
        fields = '__all__'

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)

    def validate_new_password(self, value):
        # Validate the new password using Django's built-in validators
        validate_password(value, self.context['request'].user)
        return value