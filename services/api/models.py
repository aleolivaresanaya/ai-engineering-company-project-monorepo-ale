from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


Country = Literal["Colombia", "USA"]

Currency = Literal["COP", "USD"]

SupplierStatus = Literal["active", "suspended"]

Category = Literal[
    "carne",
    "verduras_y_hortalizas",
    "salsas_y_condimentos",
    "bebidas",
    "packaging",
    "productos_limpieza",
    "lacteos",
    "carbon_y_combustible",
]


class SupplierCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=1)
    country: Country
    categories: list[Category] = Field(min_length=1)
    rate_per_unit: float = Field(gt=0, allow_inf_nan=False)
    currency: Currency
    status: SupplierStatus
    contact_email: str | None = None
    notes: str | None = None

    @model_validator(mode="after")
    def validate_currency(self):
        if self.country == "Colombia" and self.currency != "COP":
            raise ValueError("Colombia debe utilizar COP.")

        if self.country == "USA" and self.currency != "USD":
            raise ValueError("USA debe utilizar USD.")

        return self


class Supplier(SupplierCreate):
    id: int
    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )


class SupplierRateUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    rate_per_unit: float = Field(gt=0, allow_inf_nan=False)


class SupplierStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: SupplierStatus