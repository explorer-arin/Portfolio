from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import database
from .config import get_settings
from .routers import projects, resume, skills, profile
from .security import require_admin


@asynccontextmanager
async def lifespan(_: FastAPI):
    database.connect()
    await database.ensure_indexes()
    yield
    database.close()


app = FastAPI(title="Portfolio API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["*"],
)

app.include_router(profile.router)
app.include_router(projects.router)
app.include_router(skills.router)
app.include_router(resume.router)


@app.get("/api/health", tags=["health"])
async def health():
    await database.get_db().command("ping")
    return {"status": "ok"}


@app.get("/api/admin/verify", tags=["admin"], dependencies=[Depends(require_admin)])
async def verify_admin():
    """Used by the admin page to check the API key."""
    return {"ok": True}
