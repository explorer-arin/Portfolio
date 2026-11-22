from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel

from ..cloudinary_utils import SKILL_FOLDER, release_image, upload_image_file
from ..database import get_db
from ..schemas import SkillCreate, SkillOut, SkillUpdate
from ..security import require_admin

router = APIRouter(prefix="/api/skills", tags=["skills"])


class ImageRef(BaseModel):
    url: str


def to_out(doc: dict) -> SkillOut:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return SkillOut(**doc)


def oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Skill not found")


async def get_or_404(skill_id: str) -> dict:
    doc = await get_db().skills.find_one({"_id": oid(skill_id)})
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Skill not found")
    return doc


def release(url):
    return release_image(url, SKILL_FOLDER, "skills", "icon_url")


@router.post("/upload-icon", dependencies=[Depends(require_admin)])
async def upload_icon(file: UploadFile = File(...)):
    """Uploads a skill icon to Cloudinary and returns its URL."""
    return {"url": await upload_image_file(file, SKILL_FOLDER)}


@router.delete("/icon", status_code=204, dependencies=[Depends(require_admin)])
async def discard_icon(ref: ImageRef):
    """Removes an uploaded icon that was never saved to a skill (e.g. the form was cancelled)."""
    await release(ref.url)


@router.get("", response_model=list[SkillOut])
async def list_skills():
    docs = await get_db().skills.find().sort([("order", 1), ("_id", 1)]).to_list(500)
    return [to_out(d) for d in docs]


@router.post("", response_model=SkillOut, status_code=201, dependencies=[Depends(require_admin)])
async def create_skill(payload: SkillCreate):
    data = payload.model_dump()
    data["order"] = await get_db().skills.count_documents({})  # new skills go last
    res = await get_db().skills.insert_one(data)
    return to_out(await get_or_404(str(res.inserted_id)))


@router.patch("/{skill_id}", response_model=SkillOut, dependencies=[Depends(require_admin)])
async def update_skill(skill_id: str, payload: SkillUpdate):
    before = await get_or_404(skill_id)
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        await get_db().skills.update_one({"_id": oid(skill_id)}, {"$set": changes})
    if "icon_url" in changes and before.get("icon_url") != changes["icon_url"]:
        await release(before.get("icon_url"))
    return to_out(await get_or_404(skill_id))


@router.delete("/{skill_id}", status_code=204, dependencies=[Depends(require_admin)])
async def delete_skill(skill_id: str):
    doc = await get_or_404(skill_id)
    await get_db().skills.delete_one({"_id": doc["_id"]})
    await release(doc.get("icon_url"))
