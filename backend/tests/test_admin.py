from decimal import Decimal


def create_booking(client, customer_headers, service, future_date, slot):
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
    return response.json()["id"]


def test_admin_booking_transitions_and_response_relationships(
    client,
    customer_headers,
    admin_headers,
    customer,
    service,
    future_date,
):
    completed_id = create_booking(
        client, customer_headers, service, future_date, "09:00-10:00"
    )
    rejected_id = create_booking(
        client, customer_headers, service, future_date, "10:00-11:00"
    )

    listing = client.get("/api/v1/admin/bookings", headers=admin_headers)
    assert listing.status_code == 200
    assert listing.json()["total"] == 2
    listed_booking = listing.json()["items"][0]
    assert listed_booking["user"]["email"] == customer.email
    assert listed_booking["service"]["name"] == service.name

    detail = client.get(
        f"/api/v1/admin/bookings/{completed_id}", headers=admin_headers
    )
    assert detail.status_code == 200
    assert detail.json()["user"]["id"] == str(customer.id)
    assert detail.json()["service"]["id"] == str(service.id)

    invalid_transition = client.patch(
        f"/api/v1/admin/bookings/{completed_id}",
        headers=admin_headers,
        json={"status": "COMPLETED"},
    )
    assert invalid_transition.status_code == 400

    confirmed = client.patch(
        f"/api/v1/admin/bookings/{completed_id}",
        headers=admin_headers,
        json={"status": "CONFIRMED", "remarks": "Approved"},
    )
    assert confirmed.status_code == 200
    completed = client.patch(
        f"/api/v1/admin/bookings/{completed_id}",
        headers=admin_headers,
        json={"status": "COMPLETED"},
    )
    assert completed.status_code == 200

    rejected = client.patch(
        f"/api/v1/admin/bookings/{rejected_id}",
        headers=admin_headers,
        json={"status": "REJECTED"},
    )
    assert rejected.status_code == 200

    details = client.get(
        f"/api/v1/bookings/{completed_id}", headers=customer_headers
    )
    assert [item["new_status"] for item in details.json()["history"]] == [
        "PENDING",
        "CONFIRMED",
        "COMPLETED",
    ]

    forbidden = client.get("/api/v1/admin/bookings", headers=customer_headers)
    assert forbidden.status_code == 403


def test_admin_dashboard_counts_and_completed_revenue(
    client,
    customer_headers,
    admin_headers,
    service,
    future_date,
):
    pending_id = create_booking(
        client, customer_headers, service, future_date, "08:00-09:00"
    )
    confirm_id = create_booking(
        client, customer_headers, service, future_date, "09:00-10:00"
    )
    reject_id = create_booking(
        client, customer_headers, service, future_date, "10:00-11:00"
    )
    cancel_id = create_booking(
        client, customer_headers, service, future_date, "11:00-12:00"
    )
    completed_id = create_booking(
        client, customer_headers, service, future_date, "12:00-13:00"
    )

    for booking_id, status_value in (
        (confirm_id, "CONFIRMED"),
        (reject_id, "REJECTED"),
        (cancel_id, "CANCELLED"),
    ):
        if status_value == "CANCELLED":
            result = client.patch(
                f"/api/v1/bookings/{booking_id}/cancel",
                headers=customer_headers,
            )
        else:
            result = client.patch(
                f"/api/v1/admin/bookings/{booking_id}",
                headers=admin_headers,
                json={"status": status_value},
            )
        assert result.status_code == 200

    assert client.patch(
        f"/api/v1/admin/bookings/{completed_id}",
        headers=admin_headers,
        json={"status": "CONFIRMED"},
    ).status_code == 200
    assert client.patch(
        f"/api/v1/admin/bookings/{completed_id}",
        headers=admin_headers,
        json={"status": "COMPLETED"},
    ).status_code == 200

    dashboard = client.get("/api/v1/admin/dashboard", headers=admin_headers)
    assert dashboard.status_code == 200
    payload = dashboard.json()
    assert payload["total_bookings"] == 5
    assert payload["pending_bookings"] == 1
    assert payload["confirmed_bookings"] == 1
    assert payload["rejected_bookings"] == 1
    assert payload["completed_bookings"] == 1
    assert payload["cancelled_bookings"] == 1
    assert payload["total_customers"] == 1
    assert payload["total_services"] == 1
    assert Decimal(payload["total_revenue"]) == Decimal("125.00")