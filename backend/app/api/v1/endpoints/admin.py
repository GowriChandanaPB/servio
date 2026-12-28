
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.database.session import get_db

from app.schemas.admin import (
    AdminBookingUpdate,
    AdminBookingResponse,
    AdminDashboardResponse,
)
from app.schemas.pagination import PaginatedResponse

from app.services.admin_service import AdminService


router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get(
    "/bookings",
    response_model=PaginatedResponse[AdminBookingResponse],
)
def get_all_bookings(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return AdminService.get_all_bookings(db, page, page_size)


@router.get(
    "/bookings/{booking_id}",
    response_model=AdminBookingResponse,
)
def get_booking(
    booking_id: UUID,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return AdminService.get_booking(db, booking_id)


@router.patch(
    "/bookings/{booking_id}",
    response_model=AdminBookingResponse,
)
def update_booking(
    booking_id: UUID,
    data: AdminBookingUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return AdminService.update_booking(
        db, booking_id, data, admin
    )


@router.get(
    "/dashboard",
    response_model=AdminDashboardResponse,
)
def get_dashboard(
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    return AdminService.get_dashboard(db)
