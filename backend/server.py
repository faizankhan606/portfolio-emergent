from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import shutil
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Ensure uploads directory exists
UPLOADS_DIR = ROOT_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Serve uploaded images as static files
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ---------------------------------------------------------------------------
# Models
# ---------------------------------------------------------------------------

class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str


class PortfolioImage(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    url: str
    uploaded_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class ProfileData(BaseModel):
    model_config = ConfigDict(extra="ignore")

    name: str = "Faizan Khan"
    title: str = "Full Stack Developer"
    experience: str = "4 years"
    bio: str = "Passionate Full Stack Developer with 4 years of experience building scalable web applications."
    email: str = ""
    phone: str = ""
    location: str = "Remote"
    github: str = ""
    linkedin: str = ""
    instagram: str = ""


class Skill(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    category: str
    level: int
    description: str


class SkillCreate(BaseModel):
    name: str
    category: str
    level: int
    description: str


class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    technologies: List[str]
    image: str = ""
    github: str = "#"
    demo: str = "#"
    status: str = "Completed"


class ProjectCreate(BaseModel):
    title: str
    description: str
    technologies: List[str]
    image: str = ""
    github: str = "#"
    demo: str = "#"
    status: str = "Completed"


# ---------------------------------------------------------------------------
# Status routes (existing)
# ---------------------------------------------------------------------------

@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    return status_checks


# ---------------------------------------------------------------------------
# Image upload routes
# ---------------------------------------------------------------------------

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@api_router.post("/images/upload", response_model=PortfolioImage)
async def upload_image(file: UploadFile = File(...)):
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"File type '{ext}' not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}")

    # Read file content to check size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Max size is 10 MB.")

    unique_filename = f"{uuid.uuid4()}{ext}"
    file_path = UPLOADS_DIR / unique_filename

    with open(file_path, "wb") as f:
        f.write(content)

    base_url = os.environ.get('BASE_URL', '')
    image_url = f"{base_url}/uploads/{unique_filename}"

    image_obj = PortfolioImage(filename=unique_filename, url=image_url)
    doc = image_obj.model_dump()
    doc['uploaded_at'] = doc['uploaded_at'].isoformat()
    await db.portfolio_images.insert_one(doc)
    return image_obj


@api_router.get("/images", response_model=List[PortfolioImage])
async def get_images():
    images = await db.portfolio_images.find({}, {"_id": 0}).to_list(1000)
    for img in images:
        if isinstance(img.get('uploaded_at'), str):
            img['uploaded_at'] = datetime.fromisoformat(img['uploaded_at'])
    return images


@api_router.delete("/images/{image_id}")
async def delete_image(image_id: str):
    image = await db.portfolio_images.find_one({"id": image_id}, {"_id": 0})
    if not image:
        raise HTTPException(status_code=404, detail="Image not found")
    file_path = UPLOADS_DIR / image["filename"]
    if file_path.exists():
        file_path.unlink()
    await db.portfolio_images.delete_one({"id": image_id})
    return {"message": "Image deleted successfully"}


# ---------------------------------------------------------------------------
# Profile routes
# ---------------------------------------------------------------------------

@api_router.get("/portfolio/profile", response_model=ProfileData)
async def get_profile():
    profile = await db.portfolio_profile.find_one({}, {"_id": 0})
    if not profile:
        return ProfileData()
    return profile


@api_router.put("/portfolio/profile", response_model=ProfileData)
async def update_profile(profile: ProfileData):
    doc = profile.model_dump()
    await db.portfolio_profile.replace_one({}, doc, upsert=True)
    return profile


# ---------------------------------------------------------------------------
# Skills routes
# ---------------------------------------------------------------------------

@api_router.get("/portfolio/skills", response_model=List[Skill])
async def get_skills():
    return await db.portfolio_skills.find({}, {"_id": 0}).to_list(1000)


@api_router.post("/portfolio/skills", response_model=Skill)
async def create_skill(skill_in: SkillCreate):
    skill = Skill(**skill_in.model_dump())
    await db.portfolio_skills.insert_one(skill.model_dump())
    return skill


@api_router.put("/portfolio/skills/{skill_id}", response_model=Skill)
async def update_skill(skill_id: str, skill_in: SkillCreate):
    existing = await db.portfolio_skills.find_one({"id": skill_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Skill not found")
    skill = Skill(id=skill_id, **skill_in.model_dump())
    await db.portfolio_skills.replace_one({"id": skill_id}, skill.model_dump())
    return skill


@api_router.delete("/portfolio/skills/{skill_id}")
async def delete_skill(skill_id: str):
    result = await db.portfolio_skills.delete_one({"id": skill_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Skill not found")
    return {"message": "Skill deleted"}


# ---------------------------------------------------------------------------
# Projects routes
# ---------------------------------------------------------------------------

@api_router.get("/portfolio/projects", response_model=List[Project])
async def get_projects():
    return await db.portfolio_projects.find({}, {"_id": 0}).to_list(1000)


@api_router.post("/portfolio/projects", response_model=Project)
async def create_project(proj_in: ProjectCreate):
    project = Project(**proj_in.model_dump())
    await db.portfolio_projects.insert_one(project.model_dump())
    return project


@api_router.put("/portfolio/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, proj_in: ProjectCreate):
    existing = await db.portfolio_projects.find_one({"id": project_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Project not found")
    project = Project(id=project_id, **proj_in.model_dump())
    await db.portfolio_projects.replace_one({"id": project_id}, project.model_dump())
    return project


@api_router.delete("/portfolio/projects/{project_id}")
async def delete_project(project_id: str):
    result = await db.portfolio_projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted"}


# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()