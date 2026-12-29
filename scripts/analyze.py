import argparse
from pathlib import Path
from incidents_service import analyze_csv, export_results, CATEGORIES, STATUSES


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

    with file_path.open(encoding="utf-8-sig", newline="") as file:
        data = analyze_csv(file)

    total = data["total"]
    valid = data["valid"]
    invalid = data["invalid"]
    error_counts = data["error_counts"]
    category_counts = data["category_counts"]
    status_counts = data["status_counts"]
    satisfaction_total = data["satisfaction_total"]
    satisfaction_count = data["satisfaction_count"]
    score_counts = data["score_counts"]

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
        with open(
            "results.csv", "w", encoding="utf-8", newline=""
        ) as file:
            export_results(data, file)

        print("Resultados exportados a results.csv")
    else:
        print("Exportacion cancelada.")


if __name__ == "__main__":
    main()
