import csv
import re
from collections import Counter
from datetime import date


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


def analyze_csv(file):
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


    return {
        "total": total,
        "valid": valid,
        "invalid": invalid,
        "error_counts": dict(error_counts),
        "category_counts": {
            category: category_counts[category]
            for category in sorted(CATEGORIES)
        },
        "status_counts": {
            status: status_counts[status]
            for status in sorted(STATUSES)
        },
        "satisfaction_total": satisfaction_total,
        "satisfaction_count": satisfaction_count,
        "average_satisfaction": (
            round(satisfaction_total / satisfaction_count, 2)
            if satisfaction_count else None
        ),
        "score_counts": {
            score: score_counts[score]
            for score in range(1, 6)
        },
    }


def export_results(data, file):
    results = [
        ("total", data["total"]),
        ("valid", data["valid"]),
        ("invalid", data["invalid"]),
    ]

    for category in sorted(CATEGORIES):
        results.append(
            (f"category_{category}", data["category_counts"][category])
        )

    for status in sorted(STATUSES):
        results.append(
            (f"status_{status}", data["status_counts"][status])
        )

    results.append(
        ("average_satisfaction", data["average_satisfaction"])
    )

    for score in range(1, 6):
        results.append(
            (f"satisfaction_score_{score}", data["score_counts"][score])
        )

    for error, count in sorted(data["error_counts"].items()):
        results.append((f"error_{error}", count))

    writer = csv.writer(file)
    writer.writerow(["metric", "value"])
    writer.writerows(results)
