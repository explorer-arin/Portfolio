from bson import ObjectId
from bson.errors import InvalidId
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from pydantic import BaseModel

from ..cloudinary_utils import PROJECT_FOLDER, release_image, upload_image_file
from ..database import get_db
from ..schemas import ProjectCreate, ProjectOut, ProjectUpdate
from ..security import require_admin

router = APIRouter(prefix="/api/projects", tags=["projects"])


class ImageRef(BaseModel):
    url: str


def to_out(doc: dict) -> ProjectOut:
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return ProjectOut(**doc)


def oid(value: str) -> ObjectId:
    try:
        return ObjectId(value)
    except (InvalidId, TypeError):
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Project not found")


async def get_or_404(project_id: str) -> dict:
    doc = await get_db().projects.find_one({"_id": oid(project_id)})
    if not doc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Project not found")
    return doc


def release(url):
    return release_image(url, PROJECT_FOLDER, "projects", "image_url")


@router.post("/upload-image", dependencies=[Depends(require_admin)])
async def upload_image(file: UploadFile = File(...)):
    """Uploads a project image to Cloudinary and returns its URL."""
    return {"url": await upload_image_file(file, PROJECT_FOLDER)}


@router.delete("/image", status_code=204, dependencies=[Depends(require_admin)])
async def discard_image(ref: ImageRef):
    """Removes an uploaded image that was never saved to a project (e.g. the form was cancelled)."""
    await release(ref.url)


@router.get("", response_model=list[ProjectOut])
async def list_projects():
    docs = await get_db().projects.find().sort([("order", 1), ("_id", 1)]).to_list(200)
    return [to_out(d) for d in docs]


@router.get("/{project_id}", response_model=ProjectOut)
async def get_project(project_id: str):
    return to_out(await get_or_404(project_id))


@router.post("", response_model=ProjectOut, status_code=201, dependencies=[Depends(require_admin)])
async def create_project(payload: ProjectCreate):
    data = payload.model_dump()
    data["order"] = await get_db().projects.count_documents({})  # new projects go last
    res = await get_db().projects.insert_one(data)
    return to_out(await get_or_404(str(res.inserted_id)))


@router.patch("/{project_id}", response_model=ProjectOut, dependencies=[Depends(require_admin)])
async def update_project(project_id: str, payload: ProjectUpdate):
    before = await get_or_404(project_id)
    changes = payload.model_dump(exclude_unset=True)
    if changes:
        await get_db().projects.update_one({"_id": oid(project_id)}, {"$set": changes})
    # The image was removed or replaced: delete the old file from Cloudinary.
    if "image_url" in changes and before.get("image_url") != changes["image_url"]:
        await release(before.get("image_url"))
    return to_out(await get_or_404(project_id))


@router.delete("/{project_id}", status_code=204, dependencies=[Depends(require_admin)])
async def delete_project(project_id: str):
    doc = await get_or_404(project_id)
    await get_db().projects.delete_one({"_id": doc["_id"]})
    await release(doc.get("image_url"))
