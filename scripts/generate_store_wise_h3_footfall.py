import pandas as pd
import h3
from pathlib import Path

from pyspark.sql import SparkSession
from sedona.spark import SedonaContext
from pyspark.sql.functions import col, expr

GPS_FILE = "data/raw/mobile_gps_pings.csv"
STORES_FILE = "data/reference/stores.csv"
OUTPUT_FILE = Path("frontend/public/store_wise_h3_footfall.csv")

H3_RESOLUTION = 8
CATCHMENT_RADIUS = 500


def main():
    config = (
        SedonaContext.builder()
        .config(
            "spark.jars.packages",
            "org.apache.sedona:sedona-spark-shaded-3.5_2.12:1.9.1",
        )
        .config(
            "spark.sql.extensions",
            "org.apache.sedona.sql.SedonaSqlExtensions",
        )
        .config("spark.driver.memory", "4g")
        .config("spark.executor.memory", "4g")
        .getOrCreate()
    )

    spark = SedonaContext.create(config)
    spark.sparkContext.setLogLevel("WARN")

    try:
        print("Reading GPS and store data...")

        gps = (
            spark.read.option("header", True)
            .option("inferSchema", True)
            .csv(GPS_FILE)
        )

        stores = (
            spark.read.option("header", True)
            .option("inferSchema", True)
            .csv(STORES_FILE)
        )

        print(f"GPS records: {gps.count():,}")
        print(f"Stores: {stores.count()}")

        gps = gps.withColumn(
            "geometry",
            expr("ST_Point(CAST(Longitude AS DOUBLE), CAST(Latitude AS DOUBLE))")
        ).withColumn(
            "geometry_utm",
            expr("ST_Transform(geometry, 'epsg:4326', 'epsg:32643')")
        )

        stores = stores.withColumn(
            "geometry",
            expr("ST_Point(CAST(Longitude AS DOUBLE), CAST(Latitude AS DOUBLE))")
        ).withColumn(
            "geometry_utm",
            expr("ST_Transform(geometry, 'epsg:4326', 'epsg:32643')")
        ).withColumn(
            "catchment",
            expr(f"ST_Buffer(geometry_utm, {CATCHMENT_RADIUS})")
        )

        print("Applying 500-meter store catchments...")

        matched = (
            gps.join(
                stores.select("StoreID", "StoreName", "catchment"),
                expr("ST_Contains(catchment, geometry_utm)"),
                "inner",
            )
            .select(
                "DeviceID",
                "Latitude",
                "Longitude",
                "Timestamp",
                "StoreID",
                "StoreName",
            )
        )

        print(f"Matched GPS records: {matched.count():,}")

        df = pd.DataFrame([row.asDict() for row in matched.collect()])

        if df.empty:
            raise RuntimeError(
                "No GPS records matched the store catchments. Output not generated."
            )

        df["Timestamp"] = pd.to_datetime(df["Timestamp"])
        df["H3_INDEX"] = df.apply(
            lambda row: h3.latlng_to_cell(
                float(row["Latitude"]),
                float(row["Longitude"]),
                H3_RESOLUTION,
            ),
            axis=1,
        )
        df["HOUR"] = df["Timestamp"].dt.hour

        result = (
            df.groupby(["StoreID", "StoreName", "H3_INDEX", "HOUR"])
            .agg(
                LATITUDE=("Latitude", "mean"),
                LONGITUDE=("Longitude", "mean"),
                FOOTFALL=("DeviceID", "nunique"),
                TOTAL_PINGS=("DeviceID", "count"),
            )
            .reset_index()
        )

        OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)
        result.to_csv(OUTPUT_FILE, index=False)

        print("\nStore-wise H3 generation completed.")
        print("Output:", OUTPUT_FILE)
        print("Rows:", len(result))
        print("Unique H3 cells:", result["H3_INDEX"].nunique())
        print("\nStore-wise summary:")
        print(
            result.groupby(["StoreID", "StoreName"])
            .agg(
                H3_CELLS=("H3_INDEX", "nunique"),
                TOTAL_FOOTFALL=("FOOTFALL", "sum"),
                TOTAL_PINGS=("TOTAL_PINGS", "sum"),
            )
            .to_string()
        )

    finally:
        spark.stop()


if __name__ == "__main__":
    main()
