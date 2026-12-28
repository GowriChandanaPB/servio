
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.service import Service


class ServiceRepository:

    @staticmethod
    def get_all(
        db: Session,
        available_only: bool = True,
        page: int = 1,
        page_size: int = 20,
    ):
        filters = [Service.is_available.is_(True)] if available_only else []
        total = db.scalar(
            select(func.count()).select_from(Service).where(*filters)
        ) or 0
        query = (
            select(Service)
            .where(*filters)
            .order_by(Service.name, Service.id)
            .offset((page - 1) * page_size)
            .limit(page_size)
        )

        return list(db.scalars(query).all()), total

    @staticmethod
    def get_by_id(db: Session, service_id: UUID):
        return db.get(Service, service_id)

    @staticmethod
    def create(db: Session, data: dict):
        service = Service(**data)
        try:
            db.add(service)
            db.commit()
            db.refresh(service)
        except Exception:
            db.rollback()
            raise
        return service

    @staticmethod
    def update(db: Session, service: Service, data: dict):
        try:
            for key, value in data.items():
                setattr(service, key, value)

            db.commit()
            db.refresh(service)
        except Exception:
            db.rollback()
            raise
        return service
