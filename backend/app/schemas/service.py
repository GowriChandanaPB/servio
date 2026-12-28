
from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


class ServiceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=100)
    description: str = Field(min_length=5)
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    duration_minutes: int = Field(gt=0, le=1440)
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("name", "category", "description", mode="before")
    @classmethod
    def normalize_required_text(cls, value):
        return value.strip() if isinstance(value, str) else value


class ServiceUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    description: str | None = Field(default=None, min_length=5)
    price: Decimal | None = Field(
        default=None, gt=0, max_digits=10, decimal_places=2
    )
    duration_minutes: int | None = Field(default=None, gt=0, le=1440)
    image_url: str | None = Field(default=None, max_length=500)
    is_available: bool | None = None

    @field_validator("name", "category", "description", mode="before")
    @classmethod
    def normalize_required_text(cls, value):
        return value.strip() if isinstance(value, str) else value

    @model_validator(mode="after")
    def reject_null_required_fields(self):
        for field_name in self.model_fields_set - {"image_url"}:
            if getattr(self, field_name) is None:
                raise ValueError(f"{field_name} cannot be null")
        return self


class ServiceResponse(BaseModel):
    id: UUID
    name: str
    category: str
    description: str
    price: Decimal
    duration_minutes: int
    image_url: str | None
    is_available: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
