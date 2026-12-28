
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.service_repository import ServiceRepository
from app.schemas.pagination import build_paginated_response


class ServiceService:

    @staticmethod
    def get_services(db: Session, page: int, page_size: int):
        items, total = ServiceRepository.get_all(
            db, page=page, page_size=page_size
        )
        return build_paginated_response(items, total, page, page_size)

    @staticmethod
    def get_service(db: Session, service_id: UUID):
        service = ServiceRepository.get_by_id(db, service_id)

        if not service or not service.is_available:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Service not found",
            )

        return service

    @staticmethod
    def create_service(db: Session, data):
        return ServiceRepository.create(
            db,
            data.model_dump(),
        )

    @staticmethod
    def update_service(db: Session, service_id: UUID, data):
        service = ServiceRepository.get_by_id(db, service_id)

        if not service:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Service not found",
            )

        update_data = data.model_dump(exclude_unset=True)

        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields provided for update",
            )

        return ServiceRepository.update(db, service, update_data)

    @staticmethod
    def delete_service(db: Session, service_id: UUID):
        service = ServiceRepository.get_by_id(db, service_id)

        if not service:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Service not found",
            )

        if not service.is_available:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Service is already unavailable",
            )

        ServiceRepository.update(
            db, service, {"is_available": False}
        )

        return {"message": "Service successfully deactivated"}
