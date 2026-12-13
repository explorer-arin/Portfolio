from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel

from ..cloudinary_utils import PROFILE_FOLDER, release_image, upload_image_file
from ..database import get_db
from ..schemas import ProfileOut, ProfileUpdate
from ..security import require_admin

router = APIRouter(prefix="/api/profile", tags=["profile"])

DOC_ID = "main"  # a single document, like the resume


class ImageRef(BaseModel):
    url: str


def to_out(doc: dict | None) -> ProfileOut:
    return ProfileOut(**(doc or {}))


def release(url):
    return release_image(url, PROFILE_FOLDER, "profile", "image_url")


@router.get("", response_model=ProfileOut)
async def get_profile():
    return to_out(await get_db().profile.find_one({"_id": DOC_ID}))


@router.post("/upload-image", dependencies=[Depends(require_admin)])
async def upload_image(file: UploadFile = File(...)):
    """Uploads a profile photo to Cloudinary and returns its URL. It is not shown on the
    site until it is saved with PUT /api/profile."""
    return {"url": await upload_image_file(file, PROFILE_FOLDER)}


@router.delete("/image", status_code=204, dependencies=[Depends(require_admin)])
async def discard_image(ref: ImageRef):
    """Removes an uploaded photo that was never saved (e.g. the form was cancelled)."""
    await release(ref.url)


@router.put("", response_model=ProfileOut, dependencies=[Depends(require_admin)])
async def update_profile(payload: ProfileUpdate):
    before = await get_db().profile.find_one({"_id": DOC_ID})
    changes = payload.model_dump(exclude_unset=True)
    changes["updated_at"] = datetime.now(timezone.utc)
    await get_db().profile.update_one({"_id": DOC_ID}, {"$set": changes}, upsert=True)
    if before and "image_url" in changes and before.get("image_url") != changes["image_url"]:
        await release(before.get("image_url"))
    return to_out(await get_db().profile.find_one({"_id": DOC_ID}))