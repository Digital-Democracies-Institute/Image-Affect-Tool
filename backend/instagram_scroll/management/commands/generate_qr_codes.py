#!/usr/bin/env python3

import qrcode
from django.core.management.base import BaseCommand
from instagram_scroll.models import RegistrationToken

class Command(BaseCommand):
    help = "Generate QR codes for registration tokens"

    def handle(self, *args, **kwargs):
        tokens = RegistrationToken.objects.filter(used=False)
        for token in tokens:
            url = f"https://image-archiver.digitaldemocracies.org/signup?token={token.token}"
            img = qrcode.make(url)
            img.save(f"media/qrcodes/{token.token}.png")
        self.stdout.write(self.style.SUCCESS("QR codes generated successfully."))
