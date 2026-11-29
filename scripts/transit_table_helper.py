import csv
from dataclasses import dataclass
from pathlib import Path

from openpyxl import load_workbook

from service_codes import (
    COLUMN_DESTINATION,
    COLUMN_ORIGIN,
    COLUMN_SERVICES,
    COLUMN_TRANSIT_DAYS,
    SERVICE_CODES,
    SERVICE_ORDER,
)


@dataclass(frozen=True)
class Flight:
    origin: str
    destination: str
    transit_days: int
    services: list[str]


def read_flights(path: Path, sheet: str) -> list[Flight]:
    rows = read_csv_rows(path) if path.suffix.lower() == ".csv" else read_xlsx_rows(path, sheet)
    return [to_flight(row) for row in rows if row.get(COLUMN_ORIGIN)]


def read_csv_rows(path: Path) -> list[dict]:
    with path.open(newline="", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))


def read_xlsx_rows(path: Path, sheet: str) -> list[dict]:
    workbook = load_workbook(path, read_only=True, data_only=True)
    rows = workbook[sheet].iter_rows(values_only=True)
    header = [str(cell).strip() for cell in next(rows)]
    return [dict(zip(header, row)) for row in rows]


def to_flight(row: dict) -> Flight:
    return Flight(
        origin=airport_code(row[COLUMN_ORIGIN]),
        destination=airport_code(row[COLUMN_DESTINATION]),
        transit_days=int(row[COLUMN_TRANSIT_DAYS]),
        services=parse_services(row[COLUMN_SERVICES]),
    )


def airport_code(value) -> str:
    return str(value).strip().upper()


def parse_services(value) -> list[str]:
    labels = [label.strip() for label in str(value or "").split(";") if label.strip()]
    unknown = [label for label in labels if label not in SERVICE_CODES]
    if unknown:
        raise ValueError(f"Unknown special requirement(s): {unknown}")
    codes = {SERVICE_CODES[label] for label in labels}
    return [code for code in SERVICE_ORDER if code in codes]
