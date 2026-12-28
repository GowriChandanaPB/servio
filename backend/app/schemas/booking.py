
from datetime import date, datetime
from decimal import Decimal
import re
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class BookingCreate(BaseModel):
    service_id: UUID
    booking_date: date
    time_slot: str = Field(min_length=3, max_length=50)
    address: str = Field(min_length=5)
    description: str | None = None

    @field_validator("time_slot", mode="before")
    @classmethod
    def normalize_time_slot(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("time_slot")
    @classmethod
    def validate_time_slot(cls, value):
        match = re.fullmatch(
            r"([01]\d|2[0-3]):([0-5]\d)\s*-\s*([01]\d|2[0-3]):([0-5]\d)",
            value,
        )
        if not match:
            raise ValueError("Time slot must use HH:MM-HH:MM 24-hour format")

        start = int(match.group(1)) * 60 + int(match.group(2))
        end = int(match.group(3)) * 60 + int(match.group(4))
        if end <= start:
            raise ValueError("Time slot end must be after its start")

        return f"{match.group(1)}:{match.group(2)}-{match.group(3)}:{match.group(4)}"

    @field_validator("address", mode="before")
    @classmethod
    def normalize_address(cls, value):
        return value.strip() if isinstance(value, str) else value

    @field_validator("description", mode="before")
    @classmethod
    def normalize_description(cls, value):
        if isinstance(value, str):
            return value.strip() or None
        return value


class BookingServiceResponse(BaseModel):
    id: UUID
    name: str
    category: str

    model_config = ConfigDict(from_attributes=True)


class BookingResponse(BaseModel):
    id: UUID
    user_id: UUID
    service_id: UUID
    booking_date: date
    time_slot: str
    address: str
    description: str | None
    total_amount: Decimal
    status: str
    created_at: datetime
    service: BookingServiceResponse

    model_config = ConfigDict(from_attributes=True)


class BookingHistoryResponse(BaseModel):
    id: UUID
    booking_id: UUID
    old_status: str | None
    new_status: str
    changed_by: UUID | None
    remarks: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class BookingDetailResponse(BookingResponse):
    history: list[BookingHistoryResponse] = Field(default_factory=list)
