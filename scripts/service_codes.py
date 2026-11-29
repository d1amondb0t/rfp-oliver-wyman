SERVICE_CODES = {
    "Temperature controlled (2-8 C)": "TEMP",
    "Dangerous goods": "DG",
    "High-value security": "HV",
    "Fragile handling": "FRAG",
    "Oversized cargo": "OVS",
}

SERVICE_ORDER = list(SERVICE_CODES.values())

COLUMN_ORIGIN = "Origin (airport)"
COLUMN_DESTINATION = "Destination (airport)"
COLUMN_TRANSIT_DAYS = "Transit time (days)"
COLUMN_SERVICES = "Available special requirements"

DEFAULT_SHEET = "Transit Table"
