import argparse
import csv
import re
from collections import Counter
from datetime import date
from pathlib import Path


CATEGORIES = {
    "CUSTOMER_COMPLAINT",
    "EQUIPMENT",
    "SUPPLY",
    "FOOD_QUALITY",
    "STAFF",
}

STATUSES = {"OPEN", "CLOSED", "DISCARDED"}

LOCATIONS = {
    f"COL-{i:02d}" for i in range(1, 11)
} | {
    f"FLA-{i:02d}" for i in range(1, 5)
}


def validate_record(row):
    errors = []

    def field(name):
        return (row.get(name) or "").strip()

    if not re.fullmatch(r"BRS-\d{6}", field("incident_id")):
        errors.append("incident_id faltante o invalido")

    try:
        value = field("date")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
            raise ValueError
        date.fromisoformat(value)
    except ValueError:
        errors.append("Fecha faltante o invalida")

    if field("location_id") not in LOCATIONS:
        errors.append("location_id faltante o invalido")

    if field("category") not in CATEGORIES:
        errors.append("Categoria faltante o invalida")

    if len(field("description")) < 5:
        errors.append("Descripcion vacia o demasiado corta")

    if not re.fullmatch(r"MGR-\d{2}", field("reporter_id")):
        errors.append("reporter_id faltante o invalido")

    status = field("status")

    if status not in STATUSES:
        errors.append("Estado faltante o invalido")

    customer_id = field("customer_id")

    if customer_id and not re.fullmatch(r"CLI-\d{6}", customer_id):
        errors.append("customer_id invalido")

    score = field("satisfaction_score")

    if status == "CLOSED" and not score:
        errors.append("Caso cerrado sin puntuacion")

    if score:
        try:
            if not 1 <= int(score) <= 5:
                raise ValueError
        except ValueError:
            errors.append("Puntuacion fuera de rango o invalida")

    return errors


def main():
    parser = argparse.ArgumentParser(
        description="Analizador de incidencias de Brasaland"
    )

    parser.add_argument(
        "csv_file",
        help="Ruta del archivo CSV de incidencias"
    )

    args = parser.parse_args()
    file_path = Path(args.csv_file)

    if not file_path.is_file():
        print("Error: el archivo no existe.")
        return

    total = 0
    valid = 0
    invalid = 0
    error_counts = Counter()
    seen_ids = set()
    category_counts = Counter()
    status_counts = Counter()
    satisfaction_total = 0
    satisfaction_count = 0
    score_counts = Counter()

    with file_path.open(encoding="utf-8-sig", newline="") as file:
        reader = csv.DictReader(file)

        for row in reader:
            total += 1
            errors = validate_record(row)

            incident_id = (row.get("incident_id") or "").strip()

            if incident_id:
                if incident_id in seen_ids:
                    errors.append("incident_id duplicado")
                seen_ids.add(incident_id)

            if errors:
                invalid += 1
                error_counts.update(errors)
            else:
                valid += 1

                category_counts[row["category"].strip()] += 1
                status_counts[row["status"].strip()] += 1

                score = (row.get("satisfaction_score") or "").strip()

                if row["status"].strip() == "CLOSED" and score:
                    satisfaction_total += int(score)
                    satisfaction_count += 1
                    score_counts[int(score)] += 1

    print("=" * 60)
    print("BRASALAND - ANALIZADOR DE INCIDENCIAS")
    print(f"Archivo: {file_path.name}")
    print("=" * 60)

    print(f"Total de registros: {total}")
    print(f"Registros validos: {valid}")
    print(f"Registros invalidos: {invalid}")

    print("\nINCIDENCIAS POR CATEGORIA")
    print("-" * 60)

    for category in sorted(CATEGORIES):
        percentage = category_counts[category] / valid * 100 if valid else 0
        print(f"{category:<40} {category_counts[category]:>5} ({percentage:.1f}%)")

    print("\nINCIDENCIAS POR ESTADO")
    print("-" * 60)

    for status in sorted(STATUSES):
        percentage = status_counts[status] / valid * 100 if valid else 0
        print(f"{status:<40} {status_counts[status]:>5} ({percentage:.1f}%)")

    print("\nINDICE DE SATISFACCION")
    print("-" * 60)

    print(f"Casos con puntuacion: {satisfaction_count} de {status_counts['CLOSED']}")

    if satisfaction_count:
        average = satisfaction_total / satisfaction_count
        print(f"Satisfaccion media: {average:.2f}/5")
    else:
        print("Satisfaccion media: Sin datos")

    print("\nDISTRIBUCION DE SATISFACCION")
    print("-" * 60)

    for score in range(1, 6):
        print(f"Puntuacion {score}: {score_counts[score]}")

    print("\nDESGLOSE DE REGISTROS INVALIDOS")
    print("-" * 60)

    for error, count in error_counts.items():
        print(f"{error:<50} {count:>5}")

    print("=" * 60)


    answer = input(
        "¿Deseas exportar los resultados a CSV? [s / n]: "
    ).strip().lower()

    while answer not in {"s", "n"}:
        answer = input("Escribe s o n: ").strip().lower()

    if answer == "s":
        results = [
            ("total", total),
            ("valid", valid),
            ("invalid", invalid),
        ]

        for category in sorted(CATEGORIES):
            results.append(
                (f"category_{category}", category_counts[category])
            )

        for status in sorted(STATUSES):
            results.append(
                (f"status_{status}", status_counts[status])
            )

        average = (
            round(satisfaction_total / satisfaction_count, 2)
            if satisfaction_count else None
        )

        results.append(("average_satisfaction", average))

        for score in range(1, 6):
            results.append(
                (f"satisfaction_score_{score}", score_counts[score])
            )

        for error, count in sorted(error_counts.items()):
            results.append((f"error_{error}", count))

        with open(
            "results.csv", "w", encoding="utf-8", newline=""
        ) as file:
            writer = csv.writer(file)
            writer.writerow(["metric", "value"])
            writer.writerows(results)

        print("Resultados exportados a results.csv")
    else:
        print("Exportacion cancelada.")


if __name__ == "__main__":
    main()
