import uuid
from django.db import models
from django.utils import timezone
from django.utils.html import mark_safe
from django.conf import settings
from django.contrib.auth.models import User
from django.core.files.storage import FileSystemStorage
import logging
import qrcode
import os
from django.db.models.signals import post_delete
from django.dispatch import receiver

logger = logging.getLogger(__name__)

qrcode_storage = FileSystemStorage(location=os.path.join(settings.MEDIA_ROOT, "qrcodes"))

# Create your models here.

class TaskMetadata(models.Model):
    task_id = models.CharField(max_length=255, unique=True)
    username = models.CharField(max_length=255)
    video_filename = models.CharField(max_length=255)
    status = models.CharField(max_length=50)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    duration = models.FloatField(null=True, blank=True)
    number_of_images = models.IntegerField(null=True, blank=True)
    video_length = models.FloatField(null=True, blank=True)
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)
    file_size=models.BigIntegerField(null=True, blank=True)
    def expected_total_seconds(self) -> int:
        """
        *Cheap heuristic* – tune at will.
        3 * video_length     if we already know the duration
        30                   fallback for very short clips
        """
        return max(30, int((self.video_length or 30) * 3))

class RegistrationToken(models.Model):
    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    usage_limit = models.PositiveIntegerField(default=1)  # How many times it *can* be used
    times_used = models.PositiveIntegerField(default=0)   # How many times it *has* been used
    revoked = models.BooleanField(default=False)
    expires_at = models.DateTimeField(null=True, blank=True)  # Optional expiry
    created_at = models.DateTimeField(auto_now_add=True)
    used_by = models.ManyToManyField(User, blank=True, related_name="used_tokens")
    qr_code_image = models.ImageField(upload_to="qrcodes/", blank=True, null=True)

    def is_valid(self):
        not_expired = not self.expires_at or timezone.now() < self.expires_at
        under_limit = self.times_used < self.usage_limit
        return under_limit and not self.revoked and not_expired

    def generate_qr_code(self):
        from io import BytesIO
        # this shouldn't be hardcoded and should draw the url from a config
        # but it is hardcoded for now
        img = qrcode.make(f"https://image-archiver.digitaldemocracies.org/signup?token={self.token}")
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        filename = f"qrcode_{self.token}.png"
        self.qr_code_image.save(filename, buffer, save=True)

    def qr_code_preview(self):
        if self.qr_code_image:
            return mark_safe(f'<img src="{self.qr_code_image.url}" width="300" height="300" />')
        return "No QR Code"

    qr_code_preview.short_description = "QR Code"

    def __str__(self):
        return f"{self.token} ({self.times_used}/{self.usage_limit})" + \
               (" - Revoked" if self.revoked else "") + \
               (f" - Expires {self.expires_at}" if self.expires_at else "")


@receiver(post_delete, sender=TaskMetadata)
def delete_uploaded_video(sender, instance, **kwargs):
    """When a scroll session is deleted, delete its raw uploaded video from MEDIA_ROOT too."""
    name = os.path.basename(instance.video_filename or "")
    if not name:
        return
    try:
        os.remove(os.path.join(settings.MEDIA_ROOT, name))
    except FileNotFoundError:
        pass
    except OSError:
        logger.exception("Could not delete uploaded video %s", name)
