import argparse
import json
import sqlite3
from collections import Counter
from pathlib import Path

from service_codes import DEFAULT_SHEET
from transit_table_helper import Flight, read_flights


def main():
    args = parse_args()
    flights = read_flights(args.file, args.sheet)
    with sqlite3.connect(args.db) as conn:
        conn.execute("PRAGMA foreign_keys = ON")
        summary = import_flights(conn, flights)
    print(
        f"Read {len(flights)} flights from {args.file.name}. "
        f"Airports added: {summary['airport_added']}. "
        f"Flights added: {summary['added']}, updated: {summary['updated']}, unchanged: {summary['unchanged']}."
    )


def parse_args():
    parser = argparse.ArgumentParser(
        description="Import the carrier's Transit Table (flights) into the SQLite database."
    )
    parser.add_argument("file", type=Path, help="Path to the .xlsx or .csv Transit Table")
    parser.add_argument("db", type=Path, help="Path to the SQLite database file")
    parser.add_argument(
        "--sheet", default=DEFAULT_SHEET, help=f"Sheet name for .xlsx files (default: {DEFAULT_SHEET})"
    )
    return parser.parse_args()


def import_flights(conn: sqlite3.Connection, flights: list[Flight]) -> Counter:
    summary = Counter()
    for flight in flights:
        summary["airport_added"] += ensure_airport(conn, flight.origin)
        summary["airport_added"] += ensure_airport(conn, flight.destination)
        summary[upsert_flight(conn, flight)] += 1
    return summary


def ensure_airport(conn: sqlite3.Connection, code: str) -> int:
    return conn.execute("INSERT OR IGNORE INTO airports (code) VALUES (?)", (code,)).rowcount


def upsert_flight(conn: sqlite3.Connection, flight: Flight) -> str:
    existing = conn.execute(
        "SELECT transit_days, services FROM flights WHERE origin = ? AND destination = ?",
        (flight.origin, flight.destination),
    ).fetchone()
    services = json.dumps(flight.services)
    if existing is None:
        conn.execute(
            "INSERT INTO flights (origin, destination, transit_days, services) VALUES (?, ?, ?, ?)",
            (flight.origin, flight.destination, flight.transit_days, services),
        )
        return "added"
    if existing == (flight.transit_days, services):
        return "unchanged"
    conn.execute(
        "UPDATE flights SET transit_days = ?, services = ? WHERE origin = ? AND destination = ?",
        (flight.transit_days, services, flight.origin, flight.destination),
    )
    return "updated"


if __name__ == "__main__":
    main()
