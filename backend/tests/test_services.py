from decimal import Decimal

from app.models.service import Service


def test_service_update_rejects_null_for_required_fields(
    client, admin_headers, service
):
    response = client.patch(
        f"/api/v1/services/{service.id}",
        headers=admin_headers,
        json={"name": None},
    )

    assert response.status_code == 422


def test_service_admin_lifecycle_and_customer_visibility(
    client, admin_headers, customer_headers, service
):
    created = client.post(
        "/api/v1/services",
        headers=admin_headers,
        json={
            "name": "Test Electrical",
            "category": "Electrical",
            "description": "Isolated electrical service",
            "price": "89.50",
            "duration_minutes": 45,
        },
    )
    assert created.status_code == 201
    created_service_id = created.json()["id"]

    changed = client.patch(
        f"/api/v1/services/{created_service_id}",
        headers=admin_headers,
        json={"image_url": None, "price": "95.00"},
    )
    assert changed.status_code == 200
    assert Decimal(changed.json()["price"]) == Decimal("95.00")

    denied = client.patch(
        f"/api/v1/services/{service.id}",
        headers=customer_headers,
        json={"name": "Changed by customer"},
    )
    assert denied.status_code == 403
    assert client.post(
        "/api/v1/services",
        headers=customer_headers,
        json={
            "name": "Customer Service",
            "category": "Plumbing",
            "description": "Should be forbidden",
            "price": "20.00",
            "duration_minutes": 30,
        },
    ).status_code == 403
    assert client.delete(
        f"/api/v1/services/{service.id}", headers=customer_headers
    ).status_code == 403

    deactivated = client.delete(
        f"/api/v1/services/{created_service_id}",
        headers=admin_headers,
    )
    assert deactivated.status_code == 200
    assert client.get(f"/api/v1/services/{created_service_id}").status_code == 404

    listing = client.get("/api/v1/services")
    assert created_service_id not in {
        item["id"] for item in listing.json()["items"]
    }


def test_service_create_rejects_invalid_price_and_duration(
    client, admin_headers
):
    payload = {
        "name": "Test Cleaning",
        "category": "Home Cleaning",
        "description": "Isolated cleaning service",
        "price": "0",
        "duration_minutes": 60,
    }
    assert client.post(
        "/api/v1/services", headers=admin_headers, json=payload
    ).status_code == 422

    payload["price"] = "25.00"
    payload["duration_minutes"] = 1500
    assert client.post(
        "/api/v1/services", headers=admin_headers, json=payload
    ).status_code == 422


def test_services_are_paginated(client, db_session, service):
    db_session.add_all(
        [
            Service(
                name=f"Page Service {index}",
                category="Plumbing",
                description="Isolated test service",
                price=Decimal("20.00"),
                duration_minutes=30,
                is_available=True,
            )
            for index in range(2)
        ]
    )
    db_session.commit()

    response = client.get("/api/v1/services?page=1&page_size=2")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["items"]) == 2
    assert payload["total"] == 3
    assert payload["page"] == 1
    assert payload["page_size"] == 2
    assert payload["total_pages"] == 2


def test_unknown_service_id_returns_not_found(client):
    response = client.get(
        "/api/v1/services/00000000-0000-0000-0000-000000000000"
    )
    assert response.status_code == 404