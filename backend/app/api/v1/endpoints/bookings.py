
from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.dependencies import require_customer
from app.schemas.booking import (
    BookingCreate,
    BookingResponse,
    BookingDetailResponse,
)
from app.schemas.pagination import PaginatedResponse
from app.services.booking_service import BookingService


router = APIRouter(prefix="/bookings", tags=["Bookings"])


@router.post(
    "",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_booking(
    data: BookingCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_customer),
):
    return BookingService.create_booking(db, current_user, data)


@router.get("/my", response_model=PaginatedResponse[BookingResponse])
def get_my_bookings(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(require_customer),
):
    return BookingService.get_my_bookings(
        db, current_user, page, page_size
    )


@router.get("/{booking_id}", response_model=BookingDetailResponse)
def get_booking_details(
    booking_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(require_customer),
):
    return BookingService.get_booking_details(
        db, booking_id, current_user
    )


@router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: UUID,
    db: Session = Depends(get_db),
    current_user=Depends(require_customer),
):
    return BookingService.cancel_booking(
        db, booking_id, current_user
    )
