
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)
from app.repositories.user_repository import UserRepository


class AuthService:

    @staticmethod
    def update_profile(db: Session, user, data):
        return UserRepository.update(
            db,
            user,
            data.model_dump(exclude_unset=True),
        )

    @staticmethod
    def register(db: Session, data):

        existing_user = UserRepository.get_by_email(
            db, str(data.email).lower()
        )

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered",
            )

        user = UserRepository.create(
            db,
            {
                "full_name": data.full_name.strip(),
                "email": str(data.email).lower(),
                "phone": data.phone.strip(),
                "password_hash": hash_password(data.password),
                "role": "CUSTOMER",
            },
        )

        token = create_access_token(user.id, user.role)

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user,
        }

    @staticmethod
    def login(db: Session, data):

        user = UserRepository.get_by_email(
            db, str(data.email).lower()
        )

        if not user or not verify_password(
            data.password, user.password_hash
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is inactive",
            )

        token = create_access_token(user.id, user.role)

        return {
            "access_token": token,
            "token_type": "bearer",
            "user": user,
        }
