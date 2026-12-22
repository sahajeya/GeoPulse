import csv
import math
import random
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
STORE_FILE = BASE_DIR / "data/reference/stores.csv"
OUTPUT_FILE = BASE_DIR / "frontend/public/simulated_movement_arcs.csv"

random.seed(42)


def destination_point(lat, lon, distance_km, bearing_deg):
    """Calculate a nearby origin point from a store coordinate."""
    radius = 6371.0
    bearing = math.radians(bearing_deg)
    lat1 = math.radians(lat)
    lon1 = math.radians(lon)
    angular_distance = distance_km / radius

    lat2 = math.asin(
        math.sin(lat1) * math.cos(angular_distance)
        + math.cos(lat1) * math.sin(angular_distance) * math.cos(bearing)
    )
    lon2 = lon1 + math.atan2(
        math.sin(bearing) * math.sin(angular_distance) * math.cos(lat1),
        math.cos(angular_distance) - math.sin(lat1) * math.sin(lat2),
    )

    return math.degrees(lat2), math.degrees(lon2)


def main():
    with STORE_FILE.open("r", newline="", encoding="utf-8-sig") as file:
        stores = list(csv.DictReader(file))

    fields = [
        "RouteID",
        "SourceLatitude",
        "SourceLongitude",
        "TargetLatitude",
        "TargetLongitude",
        "StoreID",
        "StoreName",
        "DistanceKM",
        "DurationMinutes",
        "MovementType",
    ]

    rows = []

    for store in stores:
        target_lat = float(store["Latitude"])
        target_lon = float(store["Longitude"])

        for index in range(1, 13):
            distance_km = random.uniform(1.0, 5.0)
            bearing = random.uniform(0, 360)

            source_lat, source_lon = destination_point(
                target_lat, target_lon, distance_km, bearing
            )

            speed_kmh = random.uniform(18, 35)
            duration_minutes = distance_km / speed_kmh * 60

            rows.append({
                "RouteID": f"{store['StoreID']}_ROUTE_{index:02d}",
                "SourceLatitude": round(source_lat, 6),
                "SourceLongitude": round(source_lon, 6),
                "TargetLatitude": round(target_lat, 6),
                "TargetLongitude": round(target_lon, 6),
                "StoreID": store["StoreID"],
                "StoreName": store["StoreName"],
                "DistanceKM": round(distance_km, 2),
                "DurationMinutes": round(duration_minutes, 1),
                "MovementType": "SIMULATED",
            })

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with OUTPUT_FILE.open("w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)

    print(f"Generated routes: {len(rows)}")
    print(f"Stores covered: {len(stores)}")
    print(f"Movement type: SIMULATED")
    print(f"Output: {OUTPUT_FILE}")

    print("\nRoutes per store:")
    for store in stores:
        count = sum(row["StoreID"] == store["StoreID"] for row in rows)
        print(f"  {store['StoreName']}: {count}")

    distances = [row["DistanceKM"] for row in rows]
    print(f"\nDistance range: {min(distances):.2f}–{max(distances):.2f} km")


if __name__ == "__main__":
    main()
