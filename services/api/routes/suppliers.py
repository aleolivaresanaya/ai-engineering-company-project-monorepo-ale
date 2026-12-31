from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Response
from tinydb import Query

from database import suppliers_table
from models import (
    Category,
    Country,
    Supplier,
    SupplierCreate,
    SupplierRateUpdate,
    SupplierStatusUpdate,
)


router = APIRouter(
    prefix="/suppliers",
    tags=["Suppliers"],
)


def format_supplier(document):
    return Supplier(
        id=document.doc_id,
        **dict(document),
    )


def find_supplier(supplier_id: int):
    document = suppliers_table.get(doc_id=supplier_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Proveedor no encontrado.",
        )

    return document


@router.post("", response_model=Supplier, status_code=201)
async def create_supplier(supplier: SupplierCreate):
    data = supplier.model_dump(mode="json")
    data["updated_at"] = datetime.now(timezone.utc).isoformat()

    supplier_id = suppliers_table.insert(data)

    return format_supplier(find_supplier(supplier_id))


@router.get("", response_model=list[Supplier])
async def list_suppliers(
    country: Country | None = None,
    category: Category | None = None,
):
    query = Query()
    conditions = []

    if country is not None:
        conditions.append(query.country == country)

    if category is not None:
        conditions.append(query.categories.any([category]))

    if conditions:
        condition = conditions[0]

        for extra_condition in conditions[1:]:
            condition = condition & extra_condition

        documents = suppliers_table.search(condition)
    else:
        documents = suppliers_table.all()

    return [
        format_supplier(document)
        for document in documents
    ]


@router.get("/{supplier_id}", response_model=Supplier)
async def get_supplier(supplier_id: int):
    return format_supplier(find_supplier(supplier_id))


@router.patch("/{supplier_id}/rate", response_model=Supplier)
async def update_rate(
    supplier_id: int,
    update: SupplierRateUpdate,
):
    find_supplier(supplier_id)

    suppliers_table.update(
        {
            "rate_per_unit": update.rate_per_unit,
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
        doc_ids=[supplier_id],
    )

    return format_supplier(find_supplier(supplier_id))


@router.patch("/{supplier_id}/status", response_model=Supplier)
async def update_status(
    supplier_id: int,
    update: SupplierStatusUpdate,
):
    find_supplier(supplier_id)

    suppliers_table.update(
        {"status": update.status},
        doc_ids=[supplier_id],
    )

    return format_supplier(find_supplier(supplier_id))


@router.delete("/{supplier_id}", status_code=204)
async def delete_supplier(supplier_id: int):
    find_supplier(supplier_id)

    suppliers_table.remove(doc_ids=[supplier_id])

    return Response(status_code=204)