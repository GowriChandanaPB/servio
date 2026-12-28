
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User


class UserRepository:

    @staticmethod
    def get_by_email(db: Session, email: str):
        return db.scalar(
            select(User).where(User.email == email.lower())
        )

    @staticmethod
    def get_by_id(db: Session, user_id):
        return db.get(User, user_id)

    @staticmethod
    def create(db: Session, user_data: dict):
        user = User(**user_data)

        try:
            db.add(user)
            db.commit()
            db.refresh(user)
        except Exception:
            db.rollback()
            raise

        return user

    @staticmethod
    def update(db: Session, user: User, user_data: dict):
        try:
            for key, value in user_data.items():
                setattr(user, key, value)

            db.commit()
            db.refresh(user)
        except Exception:
            db.rollback()
            raise

        return user
