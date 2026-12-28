
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class AdminBookingUpdate(BaseModel):
    status: str = Field(
        pattern="^(CONFIRMED|REJECTED|COMPLETED)$"
    )
    remarks: str | None = None


class AdminCustomerInfo(BaseModel):
    id: UUID
    full_name: str
    email: str
    phone: str

    model_config = ConfigDict(from_attributes=True)


class AdminServiceInfo(BaseModel):
    id: UUID
    name: str
    category: str
    price: Decimal

    model_config = ConfigDict(from_attributes=True)


class AdminBookingResponse(BaseModel):
    id: UUID
    booking_date: date
    time_slot: str
    address: str
    description: str | None
    total_amount: Decimal
    status: str
    created_at: datetime
    user: AdminCustomerInfo
    service: AdminServiceInfo

    model_config = ConfigDict(from_attributes=True)


class AdminDashboardResponse(BaseModel):
    total_bookings: int
    pending_bookings: int
    confirmed_bookings: int
    rejected_bookings: int
    completed_bookings: int
    cancelled_bookings: int
    total_customers: int
    total_services: int
    total_revenue: Decimal
