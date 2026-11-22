from datetime import datetime, timezone

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import RedirectResponse, Response
from motor.motor_asyncio import AsyncIOMotorGridFSBucket

from ..database import get_db
from ..schemas import ResumeOut, ResumeUpdate
from ..security import require_admin

router = APIRouter(prefix="/api/resume", tags=["resume"])

DOC_ID = "main"
MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def bucket() -> AsyncIOMotorGridFSBucket:
    return AsyncIOMotorGridFSBucket(get_db(), bucket_name="resume_files")


def to_out(doc: dict | None) -> ResumeOut:
    doc = doc or {}
    has_file = bool(doc.get("file_id"))
    external = doc.get("external_url") or None
    return ResumeOut(
        label=doc.get("label") or "Download resume",
        has_file=has_file,
        external_url=external,
        filename=doc.get("filename"),
        updated_at=doc.get("updated_at"),
        download_url="/api/resume/download" if has_file else external,
    )


@router.get("", response_model=ResumeOut)
async def get_resume():
    return to_out(await get_db().resume.find_one({"_id": DOC_ID}))


@router.get("/download")
async def download_resume():
    doc = await get_db().resume.find_one({"_id": DOC_ID})
    if doc and doc.get("file_id"):
        stream = await bucket().open_download_stream(doc["file_id"])
        data = await stream.read()
        name = doc.get("filename") or "resume.pdf"
        return Response(
            content=data,
            media_type="application/pdf",
            headers={"Content-Disposition": f'inline; filename="{name}"'},
        )
    if doc and doc.get("external_url"):
        return RedirectResponse(doc["external_url"])
    raise HTTPException(status.HTTP_404_NOT_FOUND, "No resume has been added yet")


@router.put("", response_model=ResumeOut, dependencies=[Depends(require_admin)])
async def update_resume(payload: ResumeUpdate):
    changes = payload.model_dump(exclude_unset=True)
    changes["updated_at"] = datetime.now(timezone.utc)
    await get_db().resume.update_one({"_id": DOC_ID}, {"$set": changes}, upsert=True)
    return to_out(await get_db().resume.find_one({"_id": DOC_ID}))


@router.post("/upload", response_model=ResumeOut, dependencies=[Depends(require_admin)])
async def upload_resume(file: UploadFile = File(...)):
    data = await file.read()
    if not data.startswith(b"%PDF"):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Please upload a PDF file.")
    if len(data) > MAX_BYTES:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "PDF must be 5 MB or smaller.")

    old = await get_db().resume.find_one({"_id": DOC_ID})
    file_id = await bucket().upload_from_stream(file.filename or "resume.pdf", data)
    await get_db().resume.update_one(
        {"_id": DOC_ID},
        {"$set": {
            "file_id": file_id,
            "filename": file.filename or "resume.pdf",
            "updated_at": datetime.now(timezone.utc),
        }},
        upsert=True,
    )
    if old and old.get("file_id"):
        try:
            await bucket().delete(old["file_id"])
        except Exception:
            pass  # old file already gone; nothing to clean up
    return to_out(await get_db().resume.find_one({"_id": DOC_ID}))
