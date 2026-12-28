from app.main import app


def test_openapi_contains_all_expected_backend_routes():
    paths = app.openapi()["paths"]
    assert "/health" in paths
    assert "/health/database" in paths
    assert "/api/v1/auth/register" in paths
    assert "/api/v1/auth/login" in paths
    assert "/api/v1/auth/me" in paths
    assert "patch" in paths["/api/v1/auth/me"]
    assert "/api/v1/services" in paths
    assert "/api/v1/bookings" in paths
    assert "/api/v1/bookings/my" in paths
    assert "/api/v1/admin/bookings" in paths
    assert "/api/v1/admin/dashboard" in paths