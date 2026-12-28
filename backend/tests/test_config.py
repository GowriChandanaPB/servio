import pytest
from pydantic import ValidationError

from app.core.config import Settings
from app.database.session import normalize_database_url


def test_settings_require_a_long_signing_key():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, SECRET_KEY="too-short")


def test_cors_origins_are_explicit_and_normalized():
    configured = Settings(
        _env_file=None,
        SECRET_KEY="x" * 32,
        CORS_ORIGINS="https://app.example.com/, http://localhost:8081",
    )
    assert configured.cors_origins == [
        "https://app.example.com",
        "http://localhost:8081",
    ]

    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            SECRET_KEY="x" * 32,
            CORS_ORIGINS="*",
        )


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        ("postgres://user:pass@localhost:5432/servio", "postgresql+psycopg"),
        (
            "postgresql://user:pass@localhost:5432/servio",
            "postgresql+psycopg",
        ),
        (
            "postgresql+psycopg://user:pass@localhost:5432/servio",
            "postgresql+psycopg",
        ),
        ("sqlite:///local.db", "sqlite"),
    ],
)
def test_database_url_uses_compatible_driver(value, expected):
    assert normalize_database_url(value).drivername == expected