
from uuid import UUID
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.models.user import User
from app.models.service import Service
from app.repositories.booking_repository import BookingRepository
from app.schemas.pagination import build_paginated_response


class AdminService:

    ALLOWED_TRANSITIONS = {
        "PENDING": ["CONFIRMED", "REJECTED"],
        "CONFIRMED": ["COMPLETED"],
        "REJECTED": [],
        "COMPLETED": [],
        "CANCELLED": [],
    }

    @staticmethod
    def get_all_bookings(db: Session, page: int, page_size: int):
        total = db.scalar(select(func.count()).select_from(Booking)) or 0
        query = (
            select(Booking)
            .options(
                joinedload(Booking.user),
                joinedload(Booking.service),
            )
            .order_by(Booking.created_at.desc(), Booking.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )

        items = list(db.scalars(query).unique().all())
        return build_paginated_response(items, total, page, page_size)

    @staticmethod
    def get_booking(db: Session, booking_id: UUID):
        query = (
            select(Booking)
            .options(
                joinedload(Booking.user),
                joinedload(Booking.service),
                joinedload(Booking.history),
            )
            .where(Booking.id == booking_id)
        )

        booking = db.scalars(query).unique().first()

        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        return booking

    @staticmethod
    def update_booking(
        db: Session,
        booking_id: UUID,
        data,
        admin,
    ):
        booking = db.get(Booking, booking_id)

        if not booking:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Booking not found",
            )

        new_status = data.status
        allowed = AdminService.ALLOWED_TRANSITIONS.get(
            booking.status, []
        )

        if new_status not in allowed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"Cannot change booking status from "
                    f"{booking.status} to {new_status}"
                ),
            )

        return BookingRepository.update_status(
            db=db,
            booking=booking,
            new_status=new_status,
            changed_by=admin.id,
            remarks=data.remarks or f"Updated by administrator",
        )

    @staticmethod
    def get_dashboard(db: Session):

        def count_status(value):
            return db.scalar(
                select(func.count(Booking.id)).where(
                    Booking.status == value
                )
            ) or 0

        total_bookings = db.scalar(
            select(func.count(Booking.id))
        ) or 0

        total_customers = db.scalar(
            select(func.count(User.id)).where(
                User.role == "CUSTOMER"
            )
        ) or 0

        total_services = db.scalar(
            select(func.count(Service.id)).where(
                Service.is_available.is_(True)
            )
        ) or 0

        revenue = db.scalar(
            select(func.coalesce(func.sum(Booking.total_amount), 0))
            .where(Booking.status == "COMPLETED")
        ) or Decimal("0.00")

        return {
            "total_bookings": total_bookings,
            "pending_bookings": count_status("PENDING"),
            "confirmed_bookings": count_status("CONFIRMED"),
            "rejected_bookings": count_status("REJECTED"),
            "completed_bookings": count_status("COMPLETED"),
            "cancelled_bookings": count_status("CANCELLED"),
            "total_customers": total_customers,
            "total_services": total_services,
            "total_revenue": revenue,
        }
