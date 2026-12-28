from datetime import date, timedelta
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database.base import Base
from app.database.session import get_db
from app.main import app
from app.models.service import Service
from app.models.user import User
from app.core.security import create_access_token


@pytest.fixture
def test_engine():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)
    engine.dispose()


@pytest.fixture
def db_session(test_engine):
    test_session = sessionmaker(bind=test_engine, expire_on_commit=False)
    with test_session() as session:
        yield session


@pytest.fixture
def client(test_engine):
    test_session = sessionmaker(bind=test_engine, expire_on_commit=False)

    def override_get_db():
        with test_session() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client
    app.dependency_overrides.pop(get_db, None)


@pytest.fixture
def customer(db_session):
    user = User(
        full_name="Test Customer",
        email="customer@example.com",
        phone="+14155550123",
        password_hash="unused-test-hash",
        role="CUSTOMER",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def admin(db_session):
    user = User(
        full_name="Test Administrator",
        email="admin@example.com",
        phone="+14155550124",
        password_hash="unused-test-hash",
        role="ADMIN",
        is_active=True,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def customer_headers(customer):
    token = create_access_token(customer.id, customer.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(admin):
    token = create_access_token(admin.id, admin.role)
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def service(db_session):
    record = Service(
        name="Test Plumbing",
        category="Plumbing",
        description="Isolated test service",
        price=Decimal("125.00"),
        duration_minutes=60,
        is_available=True,
    )
    db_session.add(record)
    db_session.commit()
    db_session.refresh(record)
    return record


@pytest.fixture
def future_date():
    return (date.today() + timedelta(days=2)).isoformat()