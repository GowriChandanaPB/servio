
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.models.booking_history import BookingHistory


class BookingRepository:

    @staticmethod
    def create(db: Session, booking_data: dict, user_id: UUID):
        booking = Booking(**booking_data)

        try:
            db.add(booking)
            db.flush()

            history = BookingHistory(
                booking_id=booking.id,
                old_status=None,
                new_status="PENDING",
                changed_by=user_id,
                remarks="Booking created",
            )

            db.add(history)
            db.commit()
        except Exception:
            db.rollback()
            raise

        return BookingRepository.get_by_id(db, booking.id)

    @staticmethod
    def get_by_id(db: Session, booking_id: UUID):
        return db.scalar(
            select(Booking)
            .options(joinedload(Booking.history), joinedload(Booking.service))
            .where(Booking.id == booking_id)
        )

    @staticmethod
    def get_customer_bookings(
        db: Session,
        user_id: UUID,
        page: int = 1,
        page_size: int = 20,
    ):
        total = db.scalar(
            select(func.count()).select_from(Booking).where(
                Booking.user_id == user_id
            )
        ) or 0
        query = (
            select(Booking)
            .options(joinedload(Booking.history), joinedload(Booking.service))
            .where(Booking.user_id == user_id)
            .order_by(Booking.created_at.desc(), Booking.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )

        return list(db.scalars(query).unique().all()), total

    @staticmethod
    def get_customer_booking(
        db: Session,
        booking_id: UUID,
        user_id: UUID,
    ):
        return db.scalar(
            select(Booking)
            .options(joinedload(Booking.history), joinedload(Booking.service))
            .where(
                Booking.id == booking_id,
                Booking.user_id == user_id,
            )
        )

    @staticmethod
    def update_status(
        db: Session,
        booking: Booking,
        new_status: str,
        changed_by: UUID,
        remarks: str | None = None,
    ):
        try:
            old_status = booking.status
            booking.status = new_status

            history = BookingHistory(
                booking_id=booking.id,
                old_status=old_status,
                new_status=new_status,
                changed_by=changed_by,
                remarks=remarks,
            )

            db.add(history)
            db.commit()

            return BookingRepository.get_by_id(db, booking.id)

        except Exception:
            db.rollback()
            raise
