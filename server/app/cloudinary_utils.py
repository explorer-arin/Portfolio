"""Cloudinary helpers shared by the projects, skills and profile routers."""
import logging
import re
from urllib.parse import unquote

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException, UploadFile, status
from fastapi.concurrency import run_in_threadpool

from .config import get_settings
from .database import get_db

log = logging.getLogger("portfolio.cloudinary")

PROJECT_FOLDER = "portfolio/projects"
SKILL_FOLDER = "portfolio/skills"
PROFILE_FOLDER = "portfolio/profile"

ALLOWED_IMAGES = {"image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB
_URL_RE = re.compile(r"^https?://res\.cloudinary\.com/(?P<cloud>[^/]+)/image/upload/(?P<rest>.+)$")


def cloudinary_ready() -> bool:
    cfg = get_settings()
    if not (cfg.cloudinary_cloud_name and cfg.cloudinary_api_key and cfg.cloudinary_api_secret):
        return False
    cloudinary.config(
        cloud_name=cfg.cloudinary_cloud_name,
        api_key=cfg.cloudinary_api_key,
        api_secret=cfg.cloudinary_api_secret,
        secure=True,
    )
    return True


def public_id_from_url(url: str | None, folder: str) -> str | None:
    """.../upload/v123/<folder>/abc.jpg -> <folder>/abc. None for anything that isn't ours."""
    if not url:
        return None
    m = _URL_RE.match(url)
    if not m or m.group("cloud") != get_settings().cloudinary_cloud_name:
        return None
    parts = [unquote(x) for x in m.group("rest").split("/")]
    if parts and re.fullmatch(r"v\d+", parts[0]):
        parts = parts[1:]
    public_id = "/".join(parts).rsplit(".", 1)[0]
    return public_id if public_id.startswith(f"{folder}/") else None


async def upload_image_file(file: UploadFile, folder: str) -> str:
    """Validates an uploaded image and sends it to Cloudinary. Returns its URL."""
    if not cloudinary_ready():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Cloudinary is not configured in server/.env.")
    if file.content_type not in ALLOWED_IMAGES:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Please upload a JPG, PNG, WebP, GIF or SVG image.")
    data = await file.read()
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Image must be 5 MB or smaller.")
    try:
        result = await run_in_threadpool(
            cloudinary.uploader.upload, data, folder=folder, resource_type="image"
        )
    except Exception as exc:  # bad keys, network, ...
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, f"Cloudinary upload failed: {exc}")
    return result["secure_url"]


async def release_image(url: str | None, folder: str, collection: str, field: str) -> bool:
    """Deletes an image from Cloudinary unless it is missing, not ours, or still used by another
    document. Never raises: a Cloudinary hiccup must not block saving or deleting."""
    public_id = public_id_from_url(url, folder)
    if not public_id or not cloudinary_ready():
        return False
    if await get_db()[collection].count_documents({field: url}) > 0:
        return False  # still in use
    try:
        result = await run_in_threadpool(
            cloudinary.uploader.destroy, public_id, resource_type="image", invalidate=True
        )
        return result.get("result") in ("ok", "not found")
    except Exception as exc:
        log.warning("Could not delete %s from Cloudinary: %s", public_id, exc)
        return False