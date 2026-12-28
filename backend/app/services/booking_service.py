
from datetime import date
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.booking_repository import BookingRepository
from app.repositories.service_repository import ServiceRepository
from app.schemas.pagination import build_paginated_response


class BookingService:

    @staticmethod
    def create_booking(db: Session, user, data):

        if data.booking_date < date.today():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Booking date cannot be in the past",
            )

        service = ServiceRepository.get_by_id(db, data.service_id)

        if not service or not service.is_available:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Service is unavailable",
            )

        return BookingRepository.create(
            db,
            {
                "user_id": user.id,
                "service_id": service.id,
                "booking_date": data.booking_date,
                "time_slot": data.time_slot.strip(),
                "address": data.address.strip(),
                "description": data.description,
                "total_amount": service.price,
                "status": "PENDING",
            },
            user.id,
        )

    @staticmethod
    def get_my_bookings(db: Session, user, page: int, page_size: int):
        items, total = BookingRepository.get_customer_bookings(
            db, user.id, page, page_size
        )
        return build_paginated_response(items, total, page, page_size)

    @staticmethod
    def get_booking_details(
        db: Session,
        booking_id: UUID,
        user,
    ):
        booking = BookingRepository.get_customer_booking(
            db, booking_id, user.id
        )

        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        return booking

    @staticmethod
    def cancel_booking(
        db: Session,
        booking_id: UUID,
        user,
    ):
        booking = BookingRepository.get_customer_booking(
            db, booking_id, user.id
        )

        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        if booking.status not in ["PENDING", "CONFIRMED"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Cannot cancel a booking with status {booking.status}",
            )

        return BookingRepository.update_status(
            db=db,
            booking=booking,
            new_status="CANCELLED",
            changed_by=user.id,
            remarks="Cancelled by customer",
        )
