from fastapi.testclient import TestClient

from app.database.session import get_db
from app.main import app


def test_database_health_returns_service_unavailable_when_query_fails():
    class UnavailableSession:
        def execute(self, statement):
            raise RuntimeError("database unavailable")

    def override_get_db():
        yield UnavailableSession()

    app.dependency_overrides[get_db] = override_get_db
    try:
        response = TestClient(app).get("/health/database")
    finally:
        app.dependency_overrides.pop(get_db, None)

    assert response.status_code == 503
    assert response.json()["detail"] == {
        "status": "disconnected",
        "database": "PostgreSQL",
    }