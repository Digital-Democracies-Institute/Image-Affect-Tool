from django.core.management.base import BaseCommand
from instagram_scroll.models import RegistrationToken
import uuid

class Command(BaseCommand):
    help = "Generate a batch of one-time registration tokens"

    def add_arguments(self, parser):
        parser.add_argument("count", type=int, help="Number of tokens to generate")
        parser.add_argument("--dry-run", action="store_true", help="Simulate token generation without DB")

    def handle(self, *args, **kwargs):
        count = kwargs["count"]
        dry_run = kwargs["dry_run"]
            
        tokens = [str(uuid.uuid4()) for _ in range(count)]

        if dry_run:
            self.stdout.write(self.style.SUCCESS(f"[DRY RUN] Tokens: {tokens}"))
        else:
            # Real DB call (comment this out if DB is down)
            from instagram_scroll.models import RegistrationToken  # Import here to avoid issues
            for token in tokens:
                RegistrationToken.objects.create(token=token)

            self.stdout.write(self.style.SUCCESS(f"Successfully created {count} tokens"))
