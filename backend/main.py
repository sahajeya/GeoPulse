import csv
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "frontend" / "public"

app = FastAPI(
    title="GeoPulse API",
    description="CSV-backed API for the GeoPulse analytics dashboard",
    version="1.0.0",
)


def read_csv(filename: str) -> list[dict[str, str]]:
    path = DATA_DIR / filename

    if not path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Dataset not found: {filename}",
        )

    with path.open("r", newline="", encoding="utf-8-sig") as file:
        return list(csv.DictReader(file))


def to_number(value: Any, default: float = 0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


@app.get("/api/health")
def health():
    datasets = [
        "mobile_gps_pings.csv",
        "h3_footfall.csv",
        "store_wise_h3_footfall.csv",
        "store_cannibalization.csv",
        "simulated_movement_arcs.csv",
    ]

    return {
        "status": "healthy",
        "service": "GeoPulse API",
        "data_source": "Local CSV files",
        "datasets_available": {
            name: (DATA_DIR / name).exists()
            for name in datasets
        },
    }


@app.get("/api/store-footfall")
def store_footfall():
    # These are the existing dashboard values.
    # A store-level summary CSV is not currently available.
    return [
        {"store": "City Center", "id": "STORE001", "visitors": 286},
        {"store": "North Zone", "id": "STORE002", "visitors": 307},
        {"store": "East Zone", "id": "STORE003", "visitors": 251},
        {"store": "South Zone", "id": "STORE004", "visitors": 140},
        {"store": "West Zone", "id": "STORE005", "visitors": 307},
    ]


@app.get("/api/hourly-footfall")
def hourly_footfall():
    rows = read_csv("h3_footfall.csv")
    hour_map = {hour: 0 for hour in range(24)}

    for row in rows:
        hour = int(to_number(row.get("HOUR"), -1))
        if 0 <= hour <= 23:
            hour_map[hour] += to_number(row.get("FOOTFALL"))

    return [
        {
            "hour": f"{hour:02d}:00",
            "hourNumber": hour,
            "footfall": hour_map[hour],
        }
        for hour in range(24)
    ]


@app.get("/api/hourly-footfall-simulated")
def hourly_footfall_simulated():
    rows = read_csv("h3_footfall_peak_simulated.csv")
    hour_map = {hour: 0 for hour in range(24)}

    for row in rows:
        hour = int(to_number(row.get("HOUR"), -1))
        if 0 <= hour <= 23:
            hour_map[hour] += to_number(row.get("FOOTFALL"))

    return [
        {
            "hour": f"{hour:02d}:00",
            "hourNumber": hour,
            "footfall": hour_map[hour],
        }
        for hour in range(24)
    ]


@app.get("/api/cannibalization")
def cannibalization():
    rows = read_csv("store_cannibalization.csv")

    result = []
    for row in rows:
        result.append({
            **row,
            "percentage": to_number(row.get("CANNIBALIZATION_PERCENT")),
            "shared": int(to_number(row.get("SHARED_VISITORS"))),
        })

    return sorted(
        result,
        key=lambda item: item["percentage"],
        reverse=True,
    )



@app.get("/api/movement-arcs")
def movement_arcs():
    rows = read_csv("simulated_movement_arcs.csv")

    return [
        {
            **row,
            "SourceLatitude": to_number(row.get("SourceLatitude")),
            "SourceLongitude": to_number(row.get("SourceLongitude")),
            "TargetLatitude": to_number(row.get("TargetLatitude")),
            "TargetLongitude": to_number(row.get("TargetLongitude")),
            "DistanceKM": to_number(row.get("DistanceKM")),
            "DurationMinutes": to_number(row.get("DurationMinutes")),
            "MovementType": "SIMULATED",
        }
        for row in rows
    ]


@app.get("/api/gps-pings")
def gps_pings(
    limit: int = Query(default=100000, ge=1, le=100000),
    offset: int = Query(default=0, ge=0),
):
    rows = read_csv("mobile_gps_pings.csv")
    total = len(rows)
    selected = rows[offset:offset + limit]

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "count": len(selected),
        "data": [
            {
                "DeviceID": row["DeviceID"],
                "Latitude": to_number(row["Latitude"]),
                "Longitude": to_number(row["Longitude"]),
                "Timestamp": row["Timestamp"],
            }
            for row in selected
        ],
    }


@app.get("/api/h3-footfall")
def h3_footfall():
    rows = read_csv("h3_footfall.csv")

    return [
        {
            **row,
            "HOUR": int(to_number(row.get("HOUR"))),
            "LATITUDE": to_number(row.get("LATITUDE")),
            "LONGITUDE": to_number(row.get("LONGITUDE")),
            "FOOTFALL": int(to_number(row.get("FOOTFALL"))),
            "TOTAL_PINGS": int(to_number(row.get("TOTAL_PINGS"))),
        }
        for row in rows
    ]

@app.get("/api/store-wise-h3-footfall")
def store_wise_h3_footfall():
    rows = read_csv("store_wise_h3_footfall.csv")

    return [
        {
            **row,
            "HOUR": int(to_number(row.get("HOUR"))),
            "LATITUDE": to_number(row.get("LATITUDE")),
            "LONGITUDE": to_number(row.get("LONGITUDE")),
            "FOOTFALL": int(to_number(row.get("FOOTFALL"))),
            "TOTAL_PINGS": int(to_number(row.get("TOTAL_PINGS"))),
        }
        for row in rows
    ]
