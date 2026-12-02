"""
Private image storage in an OpenStack Swift container (e.g. the Arbutus object store).

The container has no read ACL, so nothing in it can be fetched without a valid
signature. Access uses Swift TempURLs signed with the account's TempURL key:

* the Celery task uploads each image with a short-lived signed PUT;
* the API gives an image's owner a signed GET link that expires after
  IMAGE_URL_TTL_SECONDS. The API views only return a user's own images, so
  nobody else ever receives a working link.

The TempURL key can only sign object URLs. It cannot obtain a Keystone token or
manage any other cloud resource.

Settings (from the environment): SWIFT_CONTAINER_URL, SWIFT_TEMPURL_KEY,
IMAGE_URL_TTL_SECONDS. If the first two are unset, everything here is a no-op and
the original S3 code path is used.
"""
import hashlib
import hmac
import time
from urllib.parse import quote, urlsplit

import requests
from django.conf import settings


def enabled():
    return bool(settings.SWIFT_CONTAINER_URL and settings.SWIFT_TEMPURL_KEY)


def _container_url():
    return settings.SWIFT_CONTAINER_URL.rstrip("/")


def object_url(name):
    """Unsigned URL of an object. This is what UserImage.image_url stores."""
    return f"{_container_url()}/{quote(name)}"


def _sign(method, url, expires):
    path = urlsplit(url).path
    body = f"{method}\n{expires}\n{path}".encode()
    sig = hmac.new(settings.SWIFT_TEMPURL_KEY.encode(), body, hashlib.sha256).hexdigest()
    return f"{url}?temp_url_sig={sig}&temp_url_expires={expires}"


def is_stored_here(url):
    return enabled() and bool(url) and url.startswith(_container_url() + "/")


def upload(local_path, name, content_type="image/png"):
    """Upload a file and return its unsigned object URL."""
    url = object_url(name)
    with open(local_path, "rb") as fh:
        resp = requests.put(
            _sign("PUT", url, int(time.time()) + 600),
            data=fh,
            headers={"Content-Type": content_type},
            timeout=120,
        )
    resp.raise_for_status()
    return url


def delete(url):
    resp = requests.delete(_sign("DELETE", url, int(time.time()) + 600), timeout=60)
    if resp.status_code not in (200, 204, 404):
        resp.raise_for_status()


def signed_url(url):
    """Expiring GET link for a stored image. Any other URL is returned unchanged.

    The expiry is rounded up to a whole window (1/6 of the TTL), so a link stays
    identical for a while and browsers can cache the image between page loads.
    Links are valid for between TTL and TTL * 7/6 seconds.
    """
    if not is_stored_here(url):
        return url
    ttl = settings.IMAGE_URL_TTL_SECONDS
    window = max(60, ttl // 6)
    expires = ((int(time.time()) + ttl) // window + 1) * window
    return _sign("GET", url, expires)
