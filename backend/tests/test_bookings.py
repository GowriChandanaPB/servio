from decimal import Decimal

from app.models.user import User


def test_customer_can_create_booking_with_pending_status(
    client, customer_headers, service, future_date
):
    response = client.post(
        "/api/v1/bookings",
        headers=customer_headers,
        json={
            "service_id": str(service.id),
            "booking_date": future_date,
            "time_slot": "09:00-10:00",
            "address": "123 Test Street",
        },
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["status"] == "PENDING"
    assert Decimal(payload["total_amount"]) == Decimal("125.00")
    assert payload["service"]["id"] == str(service.id)
    assert payload["service"]["name"] == service.name


def test_booking_lifecycle_history_and_customer_ownership(
    client, db_session, customer, customer_headers, service, future_date
):
    created = client.post(
        "/api/v1/bookings",
        headers=customer_headers,
        json={
            "service_id": str(service.id),
            "booking_date": future_date,
            "time_slot": "09:00-10:00",
            "address": "123 Test Street",
        },
    )
    booking_id = created.json()["id"]

    listed = client.get("/api/v1/bookings/my", headers=customer_headers)
    assert listed.status_code == 200
    assert any(
        item["id"] == booking_id for item in listed.json()["items"]
    )
    listed_booking = next(
        item for item in listed.json()["items"] if item["id"] == booking_id
    )
    assert listed_booking["service"]["name"] == service.name

    other_user = User(
        full_name="Other Customer",
        email="other-customer@example.com",
        phone="+14155550127",
        password_hash="unused-test-hash",
        role="CUSTOMER",
        is_active=True,
    )
    db_session.add(other_user)
    db_session.commit()
    db_session.refresh(other_user)
    from app.core.security import create_access_token

    other_headers = {
        "Authorization": f"Bearer {create_access_token(other_user.id, other_user.role)}"
    }
    hidden = client.get(
        f"/api/v1/bookings/{booking_id}", headers=other_headers
    )
    assert hidden.status_code == 404

    cancelled = client.patch(
        f"/api/v1/bookings/{booking_id}/cancel", headers=customer_headers
    )
    assert cancelled.status_code == 200
    assert cancelled.json()["status"] == "CANCELLED"

    details = client.get(
        f"/api/v1/bookings/{booking_id}", headers=customer_headers
    )
    assert details.status_code == 200
    assert [item["new_status"] for item in details.json()["history"]] == [
        "PENDING",
        "CANCELLED",
    ]


def test_booking_rejects_past_date_unknown_service_and_bad_payload(
    client, customer_headers, service
):
    payload = {
        "service_id": str(service.id),
        "booking_date": "2000-01-01",
        "time_slot": "09:00-10:00",
        "address": "123 Test Street",
    }
    assert client.post(
        "/api/v1/bookings", headers=customer_headers, json=payload
    ).status_code == 400

    payload["booking_date"] = "2099-01-01"
    payload["service_id"] = "00000000-0000-0000-0000-000000000000"
    assert client.post(
        "/api/v1/bookings", headers=customer_headers, json=payload
    ).status_code == 404

    payload["service_id"] = str(service.id)
    payload["time_slot"] = "not a time slot"
    assert client.post(
        "/api/v1/bookings", headers=customer_headers, json=payload
    ).status_code == 422

    payload["time_slot"] = "09:00-10:00"
    payload["address"] = "    "
    assert client.post(
        "/api/v1/bookings", headers=customer_headers, json=payload
    ).status_code == 422


def test_booking_rejects_unavailable_service(
    client, db_session, customer_headers, service, future_date
):
    service.is_available = False
    db_session.commit()

    response = client.post(
        "/api/v1/bookings",
        headers=customer_headers,
        json={
            "service_id": str(service.id),
            "booking_date": future_date,
            "time_slot": "09:00-10:00",
            "address": "123 Test Street",
        },
    )
    assert response.status_code == 404


def test_unauthenticated_booking_request_is_rejected(client):
    response = client.get("/api/v1/bookings/my")
    assert response.status_code == 401


def test_customer_booking_history_is_paginated(
    client, customer_headers, service, future_date
):
    for slot in ("09:00-10:00", "10:00-11:00", "11:00-12:00"):
        response = client.post(
            "/api/v1/bookings",
            headers=customer_headers,
            json={
                "service_id": str(service.id),
                "booking_date": future_date,
                "time_slot": slot,
                "address": "123 Test Street",
            },
        )
        assert response.status_code == 201

    response = client.get(
        "/api/v1/bookings/my?page=2&page_size=2",
        headers=customer_headers,
    )
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["items"]) == 1
    assert payload["total"] == 3
    assert payload["page"] == 2
    assert payload["page_size"] == 2
    assert payload["total_pages"] == 2