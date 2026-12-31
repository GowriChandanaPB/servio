import uuid
from uuid import UUID

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session
from supabase import create_client
from supabase.lib.client_options import SyncClientOptions

from app.database.session import get_db
from app.core.config import settings
from app.core.dependencies import require_admin
from app.schemas.service import (
    ServiceCreate,
    ServiceUpdate,
    ServiceResponse,
)
from app.schemas.pagination import PaginatedResponse
from app.services.service_service import ServiceService


router = APIRouter(prefix="/services", tags=["Services"])

BUCKET_NAME = "service-images"

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024


@router.get("", response_model=PaginatedResponse[ServiceResponse])
def get_services(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return ServiceService.get_services(db, page, page_size)


@router.post("/upload-image")
async def upload_service_image(
    file: UploadFile = File(...),
    admin=Depends(require_admin),
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WEBP and GIF images are allowed.",
        )

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(status_code=400, detail="The image is empty.")

    if len(image_bytes) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image size must be 5 MB or less.",
        )

    if (
        not settings.SUPABASE_URL
        or not settings.SUPABASE_SERVICE_ROLE_KEY
        or not settings.SUPABASE_SERVICE_ROLE_JWT
    ):
        raise HTTPException(
            status_code=500,
            detail="Supabase Storage is not configured.",
        )

    extension = ALLOWED_IMAGE_TYPES[file.content_type]
    file_path = f"services/{uuid.uuid4()}.{extension}"

    try:
        supabase = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY,
            options=SyncClientOptions(
                headers={
                    "Authorization": (
                        f"Bearer {settings.SUPABASE_SERVICE_ROLE_JWT}"
                    )
                }
            ),
        )

        supabase.storage.from_(BUCKET_NAME).upload(
            file_path,
            image_bytes,
            file_options={
                "content-type": file.content_type,
                "upsert": "false",
            },
        )

        public_url = supabase.storage.from_(BUCKET_NAME).get_public_url(file_path)

        return {
            "image_url": public_url,
            "file_path": file_path,
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Image upload failed: {str(error)}",
        )


@router.get("/{service_id}", response_model=ServiceResponse)
def get_service(
    service_id: UUID,
    db: Session = Depends(get_db),
):
    return ServiceService.get_service(db, service_id)


@router.post(
    "",
    response_model=ServiceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_service(
    data: ServiceCreate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return ServiceService.create_service(db, data)


@router.patch("/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: UUID,
    data: ServiceUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return ServiceService.update_service(db, service_id, data)


@router.delete("/{service_id}")
def delete_service(
    service_id: UUID,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return ServiceService.delete_service(db, service_id)
