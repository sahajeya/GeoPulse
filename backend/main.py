import math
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


def calculate_distance_m(lat1, lon1, lat2, lon2):
    """Calculate approximate great-circle distance in metres."""
    earth_radius = 6371000

    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lon = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(lat1_rad)
        * math.cos(lat2_rad)
        * math.sin(delta_lon / 2) ** 2
    )

    return earth_radius * 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a),
    )


@app.get("/api/store-location-impact")
def store_location_impact(
    latitude: float = Query(..., ge=-90, le=90),
    longitude: float = Query(..., ge=-180, le=180),
    radius_m: int = Query(default=500, ge=100, le=2000),
):
    gps_rows = read_csv("mobile_gps_pings.csv")

    stores_file = BASE_DIR / "data" / "reference" / "stores.csv"

    if not stores_file.exists():
        raise HTTPException(
            status_code=404,
            detail="Store reference dataset not found.",
        )

    with stores_file.open(
        "r", newline="", encoding="utf-8-sig"
    ) as file:
        stores = list(csv.DictReader(file))

    candidate_devices = set()
    store_devices = {store["StoreID"]: set() for store in stores}

    for row in gps_rows:
        device_id = row.get("DeviceID", "").strip()

        if not device_id:
            continue

        gps_lat = to_number(row.get("Latitude"), float("nan"))
        gps_lon = to_number(row.get("Longitude"), float("nan"))

        if not math.isfinite(gps_lat) or not math.isfinite(gps_lon):
            continue

        candidate_distance = calculate_distance_m(
            latitude, longitude, gps_lat, gps_lon
        )

        if candidate_distance <= radius_m:
            candidate_devices.add(device_id)

        for store in stores:
            store_distance = calculate_distance_m(
                to_number(store["Latitude"]),
                to_number(store["Longitude"]),
                gps_lat,
                gps_lon,
            )

            if store_distance <= radius_m:
                store_devices[store["StoreID"]].add(device_id)

    comparisons = []

    for store in stores:
        store_id = store["StoreID"]
        existing_devices = store_devices[store_id]

        shared_devices = candidate_devices & existing_devices
        union_count = len(candidate_devices | existing_devices)

        overlap_percentage = (
            len(shared_devices) / union_count * 100
            if union_count else 0
        )

        candidate_overlap_percentage = (
            len(shared_devices) / len(candidate_devices) * 100
            if candidate_devices else 0
        )

        comparisons.append({
            "store_id": store_id,
            "store_name": store["StoreName"],
            "existing_visitors": len(existing_devices),
            "shared_visitors": len(shared_devices),
            "overlap_percentage": round(overlap_percentage, 2),
            "candidate_overlap_percentage": round(
                candidate_overlap_percentage, 2
            ),
        })

    comparisons.sort(
        key=lambda item: item["overlap_percentage"],
        reverse=True,
    )

    return {
        "status": "ESTIMATED",
        "method": "GPS device presence within circular catchments",
        "candidate": {
            "latitude": latitude,
            "longitude": longitude,
            "radius_m": radius_m,
            "estimated_unique_visitors": len(candidate_devices),
        },
        "existing_store_count": len(stores),
        "comparisons": comparisons,
        "note": (
            "GPS presence is an estimated mobility signal, "
            "not proof of an actual store visit or future sales."
        ),
    }
