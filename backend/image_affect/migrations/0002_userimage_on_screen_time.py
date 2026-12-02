from django.db import migrations, models


class Migration(migrations.Migration):
    """Adds the approximate on-screen time of each image. Nullable, so existing rows are untouched."""

    dependencies = [
        ("image_affect", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="userimage",
            name="duration_seconds",
            field=models.FloatField(
                blank=True,
                help_text="Approximate time this image was on screen (sampled frames it stands for / frame rate)",
                null=True,
            ),
        ),
        migrations.AddField(
            model_name="userimage",
            name="first_seen_seconds",
            field=models.FloatField(
                blank=True, help_text="Time in the video when this image first appears", null=True
            ),
        ),
        migrations.AddField(
            model_name="userimage",
            name="last_seen_seconds",
            field=models.FloatField(
                blank=True, help_text="Time in the video when this image last appears", null=True
            ),
        ),
    ]
