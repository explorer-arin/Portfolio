from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


# -------------------------------- Projects ----------------------------------------
class ProjectBase(BaseModel):
    title: str
    description: str
    image_url: Optional[str] = Field(None, description="Project image (Cloudinary URL)")
    link: Optional[str] = Field("", description="Repository link")
    order: int = 0


class ProjectCreate(BaseModel):
    title: str
    description: str
    image_url: Optional[str] = None
    link: Optional[str] = ""


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    link: Optional[str] = None
    order: Optional[int] = None


class ProjectOut(ProjectBase):
    id: str


# ---------------------------- Skills ---------------------------------
class SkillBase(BaseModel):
    name: str
    icon_url: Optional[str] = Field(None, description="Skill icon (Cloudinary URL)")
    # Older skills may still carry these; the site falls back to them when there is no icon_url.
    logo: Optional[str] = None
    icon: Optional[str] = None
    order: int = 0


class SkillCreate(BaseModel):
    name: str
    icon_url: Optional[str] = None


class SkillUpdate(BaseModel):
    name: Optional[str] = None
    icon_url: Optional[str] = None
    order: Optional[int] = None


class SkillOut(SkillBase):
    id: str


# -------------------------------- Resume ------------------------------------------
class ResumeOut(BaseModel):
    model_config = ConfigDict(extra="ignore")

    label: str = "Download resume"
    has_file: bool = False
    external_url: Optional[str] = None
    filename: Optional[str] = None
    updated_at: Optional[datetime] = None
    download_url: Optional[str] = Field(None, description="Path the client should link to")


class ResumeUpdate(BaseModel):
    label: Optional[str] = None
    external_url: Optional[str] = None


# -------------------------------- Profile -----------------------------------------
class ProfileOut(BaseModel):
    model_config = ConfigDict(extra="ignore")

    image_url: Optional[str] = Field(None, description="Profile photo (Cloudinary URL)")
    updated_at: Optional[datetime] = None


class ProfileUpdate(BaseModel):
    image_url: Optional[str] = None