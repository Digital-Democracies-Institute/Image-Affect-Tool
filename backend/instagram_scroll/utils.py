import qrcode
import os
from instagram_scroll.models import RegistrationToken

QR_CODE_DIR = os.path.join("media", "qrcodes")  # Save QR codes in /media/qrcodes

if not os.path.exists(QR_CODE_DIR):
    os.makedirs(QR_CODE_DIR)

def generate_qr_code(token):
    url = f"https://image-archiver.digitaldemocracies.org/signup?token={token}"
    qr = qrcode.make(url)
    qr_path = os.path.join(QR_CODE_DIR, f"{token}.png")
    qr.save(qr_path)
    return qr_path  # Path to the QR code

