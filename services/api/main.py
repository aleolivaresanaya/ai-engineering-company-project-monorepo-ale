from fastapi.responses import Response
import csv
import io

from fastapi import FastAPI, File, HTTPException, UploadFile

from scripts.incidents_service import analyze_csv, export_results
from services.api.routes.suppliers import router as suppliers_router


app = FastAPI(
    title="Brasaland API",
    description="API para la gestion de incidencias y proveedores de Brasaland",
    version="1.0.0",
)

app.include_router(suppliers_router)

latest_results = None

REQUIRED_COLUMNS = {
    "incident_id",
    "date",
    "location_id",
    "category",
    "description",
    "reporter_id",
    "status",
    "customer_id",
    "satisfaction_score",
}


@app.post("/api/incidents/analyze")
async def analyze_incidents(file: UploadFile = File(...)):
    global latest_results

    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="El archivo debe tener formato CSV.",
        )

    content = await file.read()

    if not content.strip():
        raise HTTPException(
            status_code=400,
            detail="El archivo CSV esta vacio.",
        )

    try:
        text = content.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text), strict=True)

        columns = reader.fieldnames or []

        if (
            not REQUIRED_COLUMNS.issubset(columns)
            or len(columns) != len(set(columns))
        ):
            raise HTTPException(
                status_code=400,
                detail="El CSV tiene encabezados incorrectos o incompletos.",
            )

        for row in reader:
            if None in row or None in row.values():
                raise HTTPException(
                    status_code=400,
                    detail="El CSV contiene filas malformadas.",
                )

        results = analyze_csv(io.StringIO(text))

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="El archivo debe utilizar codificacion UTF-8.",
        )
    except csv.Error:
        raise HTTPException(
            status_code=400,
            detail="El archivo CSV esta malformado.",
        )

    if results["total"] == 0:
        raise HTTPException(
            status_code=400,
            detail="El CSV no contiene registros.",
        )

    latest_results = results

    return results


@app.get("/api/incidents/results/export")
def download_results():
    if latest_results is None:
        raise HTTPException(
            status_code=404,
            detail="No hay resultados. Primero analiza un archivo CSV.",
        )

    output = io.StringIO()
    export_results(latest_results, output)

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={
            "Content-Disposition": 'attachment; filename="results.csv"'
        },
    )


from pathlib import Path
from fastapi.staticfiles import StaticFiles

BACKOFFICE_DIR = (
    Path(__file__).resolve().parents[2] / "uis" / "backoffice"
)

app.mount(
    "/backoffice",
    StaticFiles(directory=BACKOFFICE_DIR, html=True),
    name="backoffice",
)
