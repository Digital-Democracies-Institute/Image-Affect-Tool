from django.core.management.base import BaseCommand
from instagram_scroll.models import RegistrationToken
import uuid
from datetime import timedelta
from django.utils import timezone

class Command(BaseCommand):
    help = "Generate a registration token with optional usage limit and expiration"

    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=1, help="Number of tokens to generate")
        parser.add_argument("--usage-limit", type=int, default=1, help="Maximum times the token can be used")
        parser.add_argument("--expiration-days", type=int, default=0, help="Number of days until expiry (0 is never)")

    def handle(self, *args, **options):
        count = options["count"]
        usage_limit = options["usage_limit"]
        expires_in_days = options["expiration_days"]

        expires_at = timezone.now() + timedelta(days=expires_in_days) if expires_in_days > 0 else None
        tokens = []

        for _ in range(count):
            token = str(uuid.uuid4())
            RegistrationToken.objects.create(
                token=token,
                usage_limit=usage_limit,
                times_used=0,
                expires_at=expires_at
            )
            tokens.append(token)


            self.stdout.write(self.style.SUCCESS(f"Successfully created {count} tokens"))
            for token in tokens:
                self.stdout.write(f"{token}")
                self.stdout.write("Usage limit: {usage_limit}")
                if expires_at:
                    self.stdout.write(f"  Expires at: {expires_at}")
