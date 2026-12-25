import csv
import random
from collections import Counter
from datetime import datetime
from pathlib import Path

INPUT_FILE = Path("data/raw/mobile_gps_pings.csv")
OUTPUT_FILE = Path("data/raw/mobile_gps_pings_peak_simulated.csv")

RANDOM_SEED = 42

# Relative hourly traffic weights.
# Higher values create more simulated traffic.
HOURLY_WEIGHTS = [
    0.25, 0.20, 0.18, 0.18, 0.20, 0.30,
    0.55, 1.40, 1.80, 1.80, 1.30, 0.90,
    1.00, 1.00, 1.00, 1.00, 1.10, 1.60,
    2.00, 2.00, 1.50, 0.80, 0.50, 0.30
]


def allocate_hourly_counts(total):
    weight_sum = sum(HOURLY_WEIGHTS)

    exact = [
        total * weight / weight_sum
        for weight in HOURLY_WEIGHTS
    ]

    counts = [int(value) for value in exact]
    remaining = total - sum(counts)

    order = sorted(
        range(24),
        key=lambda hour: exact[hour] - counts[hour],
        reverse=True
    )

    for hour in order[:remaining]:
        counts[hour] += 1

    return counts


def main():
    if not INPUT_FILE.exists():
        raise FileNotFoundError(INPUT_FILE)

    if OUTPUT_FILE.exists():
        raise FileExistsError(
            f"{OUTPUT_FILE} already exists. "
            "Move it or rename it before regenerating."
        )

    random.seed(RANDOM_SEED)

    with INPUT_FILE.open(newline="") as file:
        reader = csv.DictReader(file)
        fieldnames = reader.fieldnames
        rows = list(reader)

    if len(rows) != 100000:
        raise ValueError(f"Expected 100000 rows, found {len(rows)}")

    daily_rows = {}

    for row in rows:
        day = row["Timestamp"][:10]
        daily_rows.setdefault(day, []).append(row)

    new_timestamps = []

    for day, day_rows in sorted(daily_rows.items()):
        hourly_counts = allocate_hourly_counts(len(day_rows))

        for hour, count in enumerate(hourly_counts):
            for _ in range(count):
                minute = random.randint(0, 59)
                second = random.randint(0, 59)
                microsecond = random.randint(0, 999999)

                timestamp = datetime.strptime(
                    day, "%Y-%m-%d"
                ).replace(
                    hour=hour,
                    minute=minute,
                    second=second,
                    microsecond=microsecond
                )

                new_timestamps.append(
                    timestamp.strftime("%Y-%m-%d %H:%M:%S.%f")
                )

    random.shuffle(new_timestamps)
    random.shuffle(rows)

    for row, timestamp in zip(rows, new_timestamps):
        row["Timestamp"] = timestamp

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    with OUTPUT_FILE.open("w", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    print("Simulated GPS dataset created successfully.")
    print("Output:", OUTPUT_FILE)
    print("Records:", len(rows))
    print("Devices:", len(set(row["DeviceID"] for row in rows)))
    print("Days:", len(daily_rows))
    print("Random seed:", RANDOM_SEED)


if __name__ == "__main__":
    main()
