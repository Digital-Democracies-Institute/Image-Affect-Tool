import logging

from django.db import models
from django.db.models.signals import post_delete
from django.dispatch import receiver
from django.contrib.postgres.fields import JSONField
from django.conf import settings
from instagram_scroll.models import TaskMetadata
from . import object_storage

logger = logging.getLogger(__name__)


class UserImage(models.Model):
    scroll_session = models.ForeignKey(
        TaskMetadata, 
        on_delete=models.CASCADE,
        related_name='images'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='images'
    )
    image_url = models.URLField()
    affects_cache = models.JSONField(
        null=True, 
        blank=True,
        help_text="Cached version of affects for quick loading. Format: {'emotion': {'percentage': float, 'x': float, 'y': float}}"
    )
    # Approximate on-screen time in the recording, from the frame map in tasks.process_video.
    # Empty for images processed before these were recorded.
    duration_seconds = models.FloatField(
        null=True, blank=True,
        help_text="Approximate time this image was on screen (sampled frames it stands for / frame rate)"
    )
    first_seen_seconds = models.FloatField(
        null=True, blank=True, help_text="Time in the video when this image first appears"
    )
    last_seen_seconds = models.FloatField(
        null=True, blank=True, help_text="Time in the video when this image last appears"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    modified_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} - {self.scroll_session.task_id} - {self.image_url}"

    def update_affects_cache(self):
        """Updates the affects_cache field based on related ImageAffect objects"""
        affects_dict = {}
        for affect in self.affects.all():
            affects_dict[affect.emotion] = {
                'percentage': affect.percentage,
                'x': affect.x,
                'y': affect.y
            }
        self.affects_cache = affects_dict
        self.save()

    class Meta:
        indexes = [
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['scroll_session', 'created_at']),
        ]

class ImageAffect(models.Model):
    EMOTION_CHOICES = [
        ('hopeful', 'Hopeful'),
        ('happy', 'Happy'),
        ('fearful', 'Fearful'),
        ('bored', 'Bored'),
        ('sad', 'Sad'),
        ('disgusted', 'Disgusted'),
        ('angry', 'Angry'),
        ('interested', 'Interested'),
    ]

    image = models.ForeignKey(
        UserImage,
        on_delete=models.CASCADE,
        related_name='affects'
    )
    emotion = models.CharField(max_length=50, choices=EMOTION_CHOICES)
    percentage = models.FloatField()
    x = models.FloatField()
    y = models.FloatField()
    path_data = models.JSONField(
        null=True, 
        blank=True,
        help_text="Stores the complete path data as [{'x': float, 'y': float, 't': timestamp}, ...]"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.image.user.username} - {self.emotion}"

    def save(self, *args, **kwargs):
        """Override save to update the parent image's affects cache"""
        super().save(*args, **kwargs)
        self.image.update_affects_cache()

    # Meta class after all fields are defined
    class Meta:
        indexes = [
            models.Index(fields=['image', 'emotion']),
            models.Index(fields=['emotion', 'percentage']),
        ]
        unique_together = ['image', 'emotion']


@receiver(post_delete, sender=UserImage)
def delete_stored_image(sender, instance, **kwargs):
    """Delete the stored image file when its record is deleted. This also runs
    when a whole scroll session or user account is deleted (cascade)."""
    if object_storage.is_stored_here(instance.image_url):
        try:
            object_storage.delete(instance.image_url)
        except Exception:
            logger.exception("Could not delete stored image %s", instance.image_url)
