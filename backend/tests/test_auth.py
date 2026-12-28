from datetime import datetime, timedelta, timezone

import jwt
import pytest
from sqlalchemy import select

from app.core.config import settings
from app.core.security import hash_password, verify_password
from app.models.user import User


def test_registration_login_and_profile_flow(client, db_session):
    registration = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "New Customer",
            "email": "new-customer@example.com",
            "phone": "+14155550125",
            "password": "test-password-123",
        },
    )
    assert registration.status_code == 201
    user_data = registration.json()["user"]

    stored_user = db_session.scalar(
        select(User).where(User.email == "new-customer@example.com")
    )
    assert stored_user is not None
    assert stored_user.password_hash != "test-password-123"
    assert verify_password("test-password-123", stored_user.password_hash)

    login = client.post(
        "/api/v1/auth/login",
        json={
            "email": "new-customer@example.com",
            "password": "test-password-123",
        },
    )
    assert login.status_code == 200

    profile = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {login.json()['access_token']}"},
    )
    assert profile.status_code == 200
    assert profile.json()["id"] == user_data["id"]
    assert "password_hash" not in profile.json()


def test_customer_can_update_profile_without_changing_identity(
    client, db_session, customer, customer_headers
):
    response = client.patch(
        "/api/v1/auth/me",
        headers=customer_headers,
        json={"full_name": "Updated Customer", "phone": "+14155550999"},
    )
    assert response.status_code == 200
    assert response.json()["full_name"] == "Updated Customer"
    assert response.json()["phone"] == "+14155550999"
    assert response.json()["email"] == customer.email
    assert response.json()["role"] == "CUSTOMER"

    db_session.refresh(customer)
    assert customer.full_name == "Updated Customer"
    assert customer.phone == "+14155550999"


@pytest.mark.parametrize(
    "payload",
    [
        {},
        {"full_name": "    "},
        {"phone": "      "},
        {"phone": "not a phone"},
        {"full_name": None},
        {"email": "attacker@example.com"},
        {"role": "ADMIN"},
    ],
)
def test_profile_update_rejects_empty_or_protected_fields(
    client, customer_headers, payload
):
    response = client.patch(
        "/api/v1/auth/me", headers=customer_headers, json=payload
    )
    assert response.status_code == 422


def test_profile_update_requires_authentication(client):
    response = client.patch(
        "/api/v1/auth/me", json={"full_name": "Updated Customer"}
    )
    assert response.status_code == 401


@pytest.mark.parametrize(
    "payload",
    [
        {
            "full_name": "   ",
            "email": "blank-name@example.com",
            "phone": "+14155550125",
            "password": "test-password-123",
        },
        {
            "full_name": "Customer Name",
            "email": "invalid-email",
            "phone": "+14155550125",
            "password": "test-password-123",
        },
        {
            "full_name": "Customer Name",
            "email": "short-password@example.com",
            "phone": "+14155550125",
            "password": "short",
        },
        {
            "full_name": "Customer Name",
            "email": "bad-phone@example.com",
            "phone": "          ",
            "password": "test-password-123",
        },
    ],
)
def test_registration_rejects_invalid_required_fields(client, payload):
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 422


def test_duplicate_registration_and_incorrect_password_are_rejected(client):
    payload = {
        "full_name": "Duplicate Customer",
        "email": "duplicate@example.com",
        "phone": "+14155550126",
        "password": "test-password-123",
    }
    assert client.post("/api/v1/auth/register", json=payload).status_code == 201
    assert client.post("/api/v1/auth/register", json=payload).status_code == 409

    login = client.post(
        "/api/v1/auth/login",
        json={"email": payload["email"], "password": "wrong-password"},
    )
    assert login.status_code == 401


def test_invalid_and_expired_tokens_are_rejected(client, customer):
    invalid = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer not-a-jwt"},
    )
    assert invalid.status_code == 401

    expired_token = jwt.encode(
        {
            "sub": str(customer.id),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    expired = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    assert expired.status_code == 401


def test_inactive_users_cannot_login_or_use_existing_tokens(
    client, db_session, customer
):
    customer.is_active = False
    customer.password_hash = hash_password("inactive-password")
    db_session.commit()

    login = client.post(
        "/api/v1/auth/login",
        json={"email": customer.email, "password": "inactive-password"},
    )
    assert login.status_code == 403

    token = jwt.encode(
        {
            "sub": str(customer.id),
            "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
        },
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM,
    )
    profile = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert profile.status_code == 401


def test_customer_cannot_access_admin_endpoints(
    client, customer_headers
):
    response = client.get(
        "/api/v1/admin/dashboard", headers=customer_headers
    )
    assert response.status_code == 403


def test_admin_can_login_and_access_administrator_api(
    client, db_session, admin
):
    admin.password_hash = hash_password("admin-test-password")
    db_session.commit()

    login = client.post(
        "/api/v1/auth/login",
        json={"email": admin.email, "password": "admin-test-password"},
    )
    assert login.status_code == 200
    headers = {"Authorization": f"Bearer {login.json()['access_token']}"}

    dashboard = client.get("/api/v1/admin/dashboard", headers=headers)
    assert dashboard.status_code == 200