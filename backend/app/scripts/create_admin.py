
from getpass import getpass

from sqlalchemy import select

from app.database.session import SessionLocal
from app.models.user import User
from app.core.security import hash_password


def create_admin():
    print("\n========== SERVIO ADMIN SETUP ==========\n")

    full_name = input("Admin full name: ").strip()
    email = input("Admin email: ").strip().lower()
    phone = input("Admin phone: ").strip()

    password = getpass("Admin password (minimum 8 characters): ")
    confirm_password = getpass("Confirm admin password: ")

    if not full_name or not email or not phone:
        print("Error: All fields are required.")
        return

    if len(password) < 8:
        print("Error: Password must contain at least 8 characters.")
        return

    if password != confirm_password:
        print("Error: Passwords do not match.")
        return

    db = SessionLocal()

    try:
        existing_user = db.scalar(
            select(User).where(User.email == email)
        )

        if existing_user:
            print("Error: This email is already registered.")
            print("Please use a different admin email.")
            return

        admin = User(
            full_name=full_name,
            email=email,
            phone=phone,
            password_hash=hash_password(password),
            role="ADMIN",
            is_active=True,
        )

        db.add(admin)
        db.commit()

        print("\nAdmin account created successfully!")
        print(f"Name: {admin.full_name}")
        print(f"Email: {admin.email}")
        print(f"Role: {admin.role}")
        print("\nYou can now log in using the admin credentials.")

    except Exception as error:
        db.rollback()
        print(f"Admin creation failed: {error}")

    finally:
        db.close()


if __name__ == "__main__":
    create_admin()
