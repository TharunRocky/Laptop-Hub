from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import shutil

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / 'uploads'
UPLOADS_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Mount static files for uploaded images
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Hardcoded credentials
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "admin123"
DEVELOPER_USERNAME = "developer"
DEVELOPER_PASSWORD = "dev123"

# Models
class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    role: str

class Laptop(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    brand: str
    processor: str
    ram: str
    storage: str
    screen_size: str
    graphics: str
    price: float
    condition: str
    description: str
    image_path: Optional[str] = None
    is_available: bool = True
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())

class LaptopCreate(BaseModel):
    name: str
    brand: str
    processor: str
    ram: str
    storage: str
    screen_size: str
    graphics: str
    price: float
    condition: str
    description: str
    image_path: Optional[str] = None

class FieldVisibility(BaseModel):
    model_config = ConfigDict(extra="ignore")
    field_name: str
    visible: bool

class FieldVisibilityUpdate(BaseModel):
    fields: List[FieldVisibility]

# Auth dependency
def verify_admin(authorization: Optional[str] = Header(None)):
    if not authorization or authorization != "admin_token":
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True

def verify_developer(authorization: Optional[str] = Header(None)):
    if not authorization or authorization != "developer_token":
        raise HTTPException(status_code=401, detail="Unauthorized")
    return True

# Auth routes
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    if request.username == ADMIN_USERNAME and request.password == ADMIN_PASSWORD:
        return LoginResponse(token="admin_token", role="admin")
    elif request.username == DEVELOPER_USERNAME and request.password == DEVELOPER_PASSWORD:
        return LoginResponse(token="developer_token", role="developer")
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

# Laptop routes
@api_router.get("/laptops", response_model=List[Laptop])
async def get_laptops(
    search: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None
):
    query = {"is_available": True}
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"brand": {"$regex": search, "$options": "i"}}
        ]
    
    if brand:
        query["brand"] = {"$regex": brand, "$options": "i"}
    
    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None:
            query["price"]["$gte"] = min_price
        if max_price is not None:
            query["price"]["$lte"] = max_price
    
    laptops = await db.laptops.find(query, {"_id": 0}).to_list(1000)
    return laptops

@api_router.post("/laptops", response_model=Laptop)
async def create_laptop(laptop: LaptopCreate, _: bool = Depends(verify_admin)):
    laptop_obj = Laptop(**laptop.model_dump())
    doc = laptop_obj.model_dump()
    await db.laptops.insert_one(doc)
    return laptop_obj

@api_router.put("/laptops/{laptop_id}", response_model=Laptop)
async def update_laptop(laptop_id: str, laptop: LaptopCreate, _: bool = Depends(verify_admin)):
    existing = await db.laptops.find_one({"id": laptop_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Laptop not found")
    
    updated_data = laptop.model_dump()
    updated_data["id"] = laptop_id
    updated_data["created_at"] = existing["created_at"]
    
    await db.laptops.update_one({"id": laptop_id}, {"$set": updated_data})
    return Laptop(**updated_data)

@api_router.delete("/laptops/{laptop_id}")
async def delete_laptop(laptop_id: str, _: bool = Depends(verify_admin)):
    result = await db.laptops.delete_one({"id": laptop_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Laptop not found")
    return {"message": "Laptop deleted successfully"}

@api_router.post("/laptops/upload-image")
async def upload_image(file: UploadFile = File(...)):
    # Generate unique filename
    file_extension = file.filename.split(".")[-1]
    unique_filename = f"{uuid.uuid4()}.{file_extension}"
    file_path = UPLOADS_DIR / unique_filename
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    return {"image_path": f"/uploads/{unique_filename}"}

# Field visibility routes
@api_router.get("/field-visibility", response_model=List[FieldVisibility])
async def get_field_visibility():
    visibility = await db.field_visibility.find({}, {"_id": 0}).to_list(100)
    
    # Initialize default fields if empty
    if not visibility:
        default_fields = [
            {"field_name": "image", "visible": True},
            {"field_name": "name", "visible": True},
            {"field_name": "brand", "visible": True},
            {"field_name": "processor", "visible": True},
            {"field_name": "ram", "visible": True},
            {"field_name": "storage", "visible": True},
            {"field_name": "screen_size", "visible": True},
            {"field_name": "graphics", "visible": True},
            {"field_name": "price", "visible": True},
            {"field_name": "condition", "visible": True},
            {"field_name": "description", "visible": True}
        ]
        await db.field_visibility.insert_many(default_fields)
        visibility = default_fields
    
    return visibility

@api_router.put("/field-visibility")
async def update_field_visibility(update: FieldVisibilityUpdate, _: bool = Depends(verify_developer)):
    for field in update.fields:
        await db.field_visibility.update_one(
            {"field_name": field.field_name},
            {"$set": {"visible": field.visible}},
            upsert=True
        )
    return {"message": "Field visibility updated successfully"}

# Include the router in the main app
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