import { useEffect, useState, useMemo } from "react";
import { Provider } from "react-redux";
import {
  createStore,
  combineReducers,
  applyMiddleware,
} from "redux";
import KeplerGl from "@kepler.gl/components";
import keplerGlReducer, {
  enhanceReduxMiddleware,
} from "@kepler.gl/reducers";
import { addDataToMap, addLayer, layerTypeChange, layerConfigChange } from "@kepler.gl/actions";
import { KeplerGlSchema } from "@kepler.gl/schemas";
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import "./App.css";

const reducers = combineReducers({
  keplerGl: keplerGlReducer,
});

const store = createStore(
  reducers,
  {},
  applyMiddleware(...enhanceReduxMiddleware([]))
);

const geopulseMapConfig = {
  version: "v1",
  config: {
    visState: {
      filters: [],

      layers: [
        {
          id: "mobile-gps-layer",
          type: "point",
          config: {
            dataId: "mobile_gps_pings",
            columnMode: "points",
            label: "mobile_gps_pings",
            color: [183, 136, 94],
            highlightColor: [252, 242, 26, 255],
            columns: {
              lat: "Latitude",
              lng: "Longitude",
            },
            isVisible: true,
            visConfig: {
              pulseTrigger: "continuous",
              pulseTimeField: "",
              pulseDurationMs: 1000,
              glowEnabled: false,
              glowExtent: 2,
              glowStrength: 0.5,
              pulseEnabled: false,
              pulseMode: "pulse",
              pulseSpeed: 1,
              pulseExpansion: 2,
              radius: 1,
              fixedRadius: true,
              opacity: 0.12,
              outline: false,
              thickness: 2,
              strokeColor: null,
              colorRange: {
                name: "Global Warming",
                type: "sequential",
                category: "Uber",
                colors: [
                  "#4C0035",
                  "#880030",
                  "#B72F15",
                  "#D6610A",
                  "#EF9100",
                  "#FFC300",
                ],
              },
              strokeColorRange: {
                name: "Global Warming",
                type: "sequential",
                category: "Uber",
                colors: [
                  "#4C0035",
                  "#880030",
                  "#B72F15",
                  "#D6610A",
                  "#EF9100",
                  "#FFC300",
                ],
              },
              radiusRange: [0, 50],
              filled: true,
              billboard: false,
              allowHover: true,
              showNeighborOnHover: false,
              showHighlightColor: true,
            },
            hidden: false,
            textLabel: [
              {
                field: null,
                color: [255, 255, 255],
                size: 18,
                weight: 400,
                offset: [0, 0],
                anchor: "start",
                alignment: "center",
                outlineWidth: 0,
                outlineColor: [255, 0, 0, 255],
                background: false,
                backgroundColor: [0, 0, 200, 255],
                collisionEnabled: false,
              },
            ],
          },
          visualChannels: {
            colorField: null,
            colorScale: "quantile",
            strokeColorField: null,
            strokeColorScale: "quantile",
            sizeField: null,
            sizeScale: "linear",
          },
        },

        {
          id: "movement-arcs-layer",
          type: "arc",
          config: {
            dataId: "movement_arcs",
            columnMode: "points",
            label: "Simulated Movement Arcs",
            color: [245, 158, 11],
            highlightColor: [255, 255, 255, 255],
            columns: {
              lat0: "SourceLatitude",
              lng0: "SourceLongitude",
              lat1: "TargetLatitude",
              lng1: "TargetLongitude",
            },
            isVisible: true,
            visConfig: {
              opacity: 0.8,
              thickness: 2,
              colorRange: {
                name: "Movement Amber",
                type: "sequential",
                category: "Uber",
                colors: ["#FDE68A", "#F59E0B", "#B45309"],
              },
              sizeRange: [0, 10],
              targetColor: [255, 255, 255],
              targetArrowEnabled: true,
              targetArrowShape: "chevron",
              targetArrowSize: 12,
            },
            hidden: false,
            textLabel: [],
          },
          visualChannels: {
            colorField: null,
            colorScale: "quantile",
            sizeField: null,
            sizeScale: "linear",
            targetColorField: null,
            targetColorScale: "quantile",
          },
        },

        {
          id: "h3-footfall-layer",
          type: "hexagonId",
          config: {
            dataId: "h3_cells",
            label: "Aggregated H3 Footfall",
            color: [114, 12, 157],
            highlightColor: [252, 242, 26, 255],
            columns: {
              hex_id: "H3_INDEX",
            },
            isVisible: true,
            visConfig: {
              colorRange: {
                name: "Footfall Intensity",
                type: "qualitative",
                category: "Uber",
                colors: [
                  "#22C55E",
                  "#F59E0B",
                  "#EF4444",
                ],
              },
              filled: true,
              opacity: 0.47,
              outline: true,
              strokeColor: [35, 25, 50],
              strokeColorRange: {
                name: "Global Warming",
                type: "sequential",
                category: "Uber",
                colors: [
                  "#4C0035",
                  "#880030",
                  "#B72F15",
                  "#D6610A",
                  "#EF9100",
                  "#FFC300",
                ],
              },
              strokeOpacity: 1,
              thickness: 1,
              coverage: 1,
              enable3d: true,
              sizeRange: [0, 100],
              coverageRange: [0, 1],
              elevationScale: 10,
              enableElevationZoomFactor: true,
              fixedHeight: false,
            },
            hidden: false,
            textLabel: [
              {
                field: null,
                color: [255, 255, 255],
                size: 18,
                weight: 400,
                offset: [0, 0],
                anchor: "middle",
                alignment: "center",
                outlineWidth: 0,
                outlineColor: [255, 0, 0, 255],
                background: false,
                backgroundColor: [0, 0, 200, 255],
                collisionEnabled: false,
              },
            ],
          },
          visualChannels: {
            colorField: {
              name: "INTENSITY",
              type: "integer",
            },
            colorScale: "ordinal",
            strokeColorField: null,
            strokeColorScale: "quantile",
            sizeField: {
              name: "FOOTFALL",
              type: "integer",
            },
            sizeScale: "linear",
            coverageField: null,
            coverageScale: "linear",
          },
        },
      ],

      effects: [],
      annotations: [],

      interactionConfig: {
        tooltip: {
          fieldsToShow: {
            mobile_gps_pings: [
              {
                name: "DeviceID",
                format: null,
              },
              {
                name: "Latitude",
                format: null,
              },
              {
                name: "Longitude",
                format: null,
              },
              {
                name: "Timestamp",
                format: "L LTS",
              },
            ],
            h3_cells: [
              {
                name: "H3_INDEX",
                format: null,
              },
              {
                name: "LATITUDE",
                format: null,
              },
              {
                name: "LONGITUDE",
                format: null,
              },
              {
                name: "FOOTFALL",
                format: null,
              },
              {
                name: "TOTAL_PINGS",
                format: null,
              },
            ],
          },
          timezone: null,
          compareMode: false,
          compareType: "absolute",
          enabled: true,
        },
        legend: {
          hideInvisibleLayers: false,
          enabled: false,
        },
        brush: {
          size: 2.5,
          enabled: false,
        },
        geocoder: {
          limitSearch: false,
          color: [255, 0, 0],
          enabled: false,
        },
        coordinate: {
          enabled: false,
        },
        annotation: {
          enabled: false,
        },
        zoomOpacity: {
          controllers: [],
          enabled: false,
        },
      },

      layerBlending: "normal",
      overlayBlending: "normal",
      splitMaps: [],
      animationConfig: {
        currentTime: null,
        speed: 1,
        timeFormat: null,
        timezone: null,
      },
      editor: {
        features: [],
        visible: true,
      },
      layerOrder: [
        "mobile-gps-layer",
        "h3-footfall-layer",
      ],
      groupBys: [],
      joins: [],
    },

    mapState: {
      bearing: 24,
      dragRotate: true,
      latitude: 11.061552541042545,
      longitude: 76.94245946868107,
      pitch: 50,
      zoom: 10.11289728450499,
      isSplit: false,
      isViewportSynced: true,
      isZoomLocked: false,
      splitMapViewports: [],
      maxPitch: 60,
      mapSplitMode: "SINGLE_MAP",
      swipeComparePercentage: 50,
      mapViewMode: "MODE_3D",
      globe: {
        enabled: false,
        config: {
          atmosphere: true,
          hugeHalo: true,
          hugeHaloRadius: 3.5,
          hugeHaloOpacity: 0.2,
          azimuth: false,
          azimuthAngle: 45,
          terminator: true,
          terminatorOpacity: 0.35,
          basemap: true,
          labels: false,
          labelsColor: [114.75, 114.75, 114.75],
          adminLines: true,
          adminLinesColor: [40, 63, 93],
          water: true,
          waterColor: [17, 35, 48],
          surface: true,
          surfaceColor: [9, 16, 29],
          backgroundColor: [4, 9, 17],
          stars: true,
        },
      },
    },

    mapStyle: {
      styleType: "dark-matter",
      topLayerGroups: {},
      visibleLayerGroups: {
        label: true,
        road: true,
        border: false,
        building: true,
        water: true,
        land: true,
        "3d building": false,
      },
      threeDBuildingColor: [
        15.035172933000911,
        15.035172933000911,
        15.035172933000911,
      ],
      backgroundColor: [0, 0, 0],
      mapStyles: {},
    },

    uiState: {
      mapControls: {
        mapLegend: {
          active: false,
        },
        chart: {
          active: false,
        },
        cameraBookmarks: {
          show: false,
          settings: {
            position: {
              x: 60,
              y: 20,
              anchorX: "right",
              anchorY: "top",
            },
            contentHeight: -1,
          },
        },
        mapInfo: {
          active: true,
          show: true,
        },
      },
      locale: "en",
      theme: "dark",
    },
  },
};

const createImpactPointLayer = (id, dataId, label, color, radius) => {
  const layer = JSON.parse(
    JSON.stringify(geopulseMapConfig.config.visState.layers[0])
  );

  layer.id = id;
  layer.config.dataId = dataId;
  layer.config.label = label;
  layer.config.color = color;
  layer.config.visConfig.radius = radius;
  layer.config.visConfig.fixedRadius = true;
  layer.config.visConfig.opacity = 1;
  layer.config.visConfig.outline = true;
  layer.config.visConfig.thickness = 2;

  return layer;
};


  createImpactPointLayer(
    "candidate-location-layer",
    "impact_candidate",
    "Candidate Location",
    [239, 68, 68],
    18
  )
;

const parsedGeoPulseConfig =
  KeplerGlSchema.parseSavedConfig(geopulseMapConfig);



const COLORS = ["#7c6cff", "#21c7a8", "#f6ad55", "#ec6b91", "#45a4e8"];

function MetricCard({ label, value, detail, icon }) {

  return (
    <article className="metric-card">
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">{icon}</span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-detail">{detail}</div>
    </article>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function GeoPulseDashboard() {
  const [hourly, setHourly] = useState([]);
  const [hourlyMode, setHourlyMode] = useState("original");
  const [storeFootfall, setStoreFootfall] = useState([]);
  const [cannibalization, setCannibalization] = useState([]);
  const [gpsCount, setGpsCount] = useState(100000);
  const [movementArcCount, setMovementArcCount] = useState(0);
  const [mapConfigInitialized, setMapConfigInitialized] = useState(false);
  const [movementArcRows, setMovementArcRows] = useState([]);
  const [deviceCount, setDeviceCount] = useState(1000);
  const [h3Count, setH3Count] = useState(351);
  const [h3Rows, setH3Rows] = useState([]);
  const [storeWiseH3Rows, setStoreWiseH3Rows] = useState([]);
  const [selectedStore, setSelectedStore] = useState("all");
  const activeH3Rows = selectedStore === "all"
    ? h3Rows
    : storeWiseH3Rows.filter((row) => row.StoreID === selectedStore);
  const [mapHour, setMapHour] = useState(0);
  const [minFootfall, setMinFootfall] = useState(1);
  const [isMapPlaying, setIsMapPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedHour, setSelectedHour] = useState("all");
  const [dataError, setDataError] = useState("");
  // Store Location Impact Simulator
  const [candidateLatitude, setCandidateLatitude] = useState("11.025");
  const [candidateLongitude, setCandidateLongitude] = useState("76.985");
  const [candidateRadius, setCandidateRadius] = useState("500");
  const [impactResult, setImpactResult] = useState(null);
  const [impactLoading, setImpactLoading] = useState(false);
  const [impactError, setImpactError] = useState("");


  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      try {
        const endpoints = [
          "/api/cannibalization",
          "/api/store-footfall",
        ];

        const responses = await Promise.all(
          endpoints.map(async (url) => {
            const response = await fetch(url);
            if (!response.ok) {
              throw new Error(`API request failed: ${url} (${response.status})`);
            }
            return response.json();
          })
        );

        if (!active) return;

        const [cannibalizationRows, storeRows] = responses;

        setCannibalization(cannibalizationRows);
        setStoreFootfall(storeRows);
        setLoading(false);
      } catch (error) {
        console.error("Dashboard API loading failed:", error);
        if (active) {
          setDataError("Dashboard API could not load data. Check that the GeoPulse backend is running.");
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadHourlyData() {
      const endpoint = hourlyMode === "simulated"
        ? "/api/hourly-footfall-simulated"
        : "/api/hourly-footfall";

      try {
        const response = await fetch(endpoint);
        if (!response.ok) {
          throw new Error(`Hourly API failed: ${response.status}`);
        }

        const rows = await response.json();
        if (active) {
          setHourly(rows);
        }
      } catch (error) {
        console.error("Hourly data loading failed:", error);
        if (active) {
          setDataError("Hourly footfall data could not be loaded.");
        }
      }
    }

    loadHourlyData();

    return () => {
      active = false;
    };
  }, [hourlyMode]);

  const totalHourlyFootfall = useMemo(
    () => hourly.reduce((sum, row) => sum + row.footfall, 0),
    [hourly]
  );

  const selectedHourData = useMemo(() => {
    if (selectedHour === "all") return hourly;
    return hourly.filter((row) => row.hourNumber === Number(selectedHour));
  }, [hourly, selectedHour]);

  const mapHourMetrics = useMemo(() => {
    const rows = activeH3Rows.filter((row) => Number(row.HOUR) === mapHour);

    return {
      activeCells: new Set(rows.map((row) => row.H3_INDEX).filter(Boolean)).size,
      totalFootfall: rows.reduce((sum, row) => sum + (Number(row.FOOTFALL) || 0), 0),
      totalPings: rows.reduce((sum, row) => sum + (Number(row.TOTAL_PINGS) || 0), 0),
    };
  }, [activeH3Rows, mapHour]);

  const hourlyHotspots = useMemo(() => {
    const rows = activeH3Rows.filter(
      (row) => Number(row.HOUR) === mapHour && row.H3_INDEX
    );

    if (!rows.length) return [];

    const averageFootfall =
      rows.reduce((sum, row) => sum + (Number(row.FOOTFALL) || 0), 0) /
      rows.length;

    return rows
      .filter((row) => Number(row.FOOTFALL) > averageFootfall)
      .sort((a, b) => Number(b.FOOTFALL) - Number(a.FOOTFALL))
      .slice(0, 5)
      .map((row) => ({
        id: row.H3_INDEX,
        latitude: Number(row.LATITUDE),
        longitude: Number(row.LONGITUDE),
        footfall: Number(row.FOOTFALL) || 0,
        pings: Number(row.TOTAL_PINGS) || 0,
      }));
  }, [activeH3Rows, mapHour]);

  const peakHour = useMemo(() => {
    if (!hourly.length) return "--";
    return hourly.reduce((best, row) =>
      row.footfall > best.footfall ? row : best
    ).hour;
  }, [hourly]);

  const morningFootfall = hourly
    .filter((row) => row.hourNumber >= 6 && row.hourNumber < 12)
    .reduce((sum, row) => sum + row.footfall, 0);

  const eveningFootfall = hourly
    .filter((row) => row.hourNumber >= 17 && row.hourNumber < 22)
    .reduce((sum, row) => sum + row.footfall, 0);

  useEffect(() => {
    let active = true;

    async function loadGpsData() {
      try {
        const response = await fetch("/api/gps-pings?limit=100000");
        if (!response.ok) throw new Error(`GPS API failed: ${response.status}`);

        const result = await response.json();
        if (!active) return;

        const gpsRows = result.data || [];
        const rows = gpsRows.map((row) => [
          row.DeviceID,
          Number(row.Latitude),
          Number(row.Longitude),
          row.Timestamp,
        ]);

        setGpsCount(result.total ?? gpsRows.length);
        setDeviceCount(new Set(gpsRows.map((row) => row.DeviceID)).size);

        store.dispatch(
          addDataToMap({
            datasets: {
              info: {
                label: "GeoPulse Mobile GPS Pings",
                id: "mobile_gps_pings",
              },
              data: {
                fields: [
                  { name: "DeviceID", type: "string" },
                  { name: "Latitude", type: "real" },
                  { name: "Longitude", type: "real" },
                  { name: "Timestamp", type: "timestamp" },
                ],
                rows,
              },
            },
            options: { centerMap: false, readOnly: false },
          })
        );
      } catch (error) {
        console.error("GPS API loading failed:", error);
        if (active) setDataError("GPS map data could not be loaded from the backend API.");
      }
    }

    loadGpsData();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadH3Data() {
      try {
        const response = await fetch("/api/h3-footfall");
        if (!response.ok) throw new Error(`H3 API failed: ${response.status}`);

        const rows = await response.json();
        if (!active) return;

        setH3Rows(rows);
        setH3Count(new Set(rows.map((row) => row.H3_INDEX)).size);
        console.log("GeoPulse API H3 records:", rows.length);
      } catch (error) {
        console.error("H3 API loading failed:", error);
        if (active) setDataError("H3 map data could not be loaded from the backend API.");
      }
    }

    loadH3Data();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadStoreWiseH3Data() {
      try {
        const response = await fetch("/api/store-wise-h3-footfall");
        if (!response.ok) {
          throw new Error(`Store-wise H3 API failed: ${response.status}`);
        }

        const rows = await response.json();
        if (active) {
          setStoreWiseH3Rows(rows);
          console.log("GeoPulse store-wise H3 records:", rows.length);
        }
      } catch (error) {
        console.error("Store-wise H3 API loading failed:", error);
        if (active) {
          setDataError("Store-wise H3 data could not be loaded from the backend API.");
        }
      }
    }

    loadStoreWiseH3Data();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMovementArcs() {
      try {
        const response = await fetch("/api/movement-arcs");
        if (!response.ok) {
          throw new Error(`Movement Arc API failed: ${response.status}`);
        }

        const arcRows = await response.json();
        if (!active) return;

        const rows = arcRows.map((row) => [
          row.RouteID,
          Number(row.SourceLatitude),
          Number(row.SourceLongitude),
          Number(row.TargetLatitude),
          Number(row.TargetLongitude),
          row.StoreID,
          row.StoreName,
          Number(row.DistanceKM),
          Number(row.DurationMinutes),
          "SIMULATED",
        ]);

        setMovementArcCount(rows.length);
        setMovementArcRows(rows);

        console.log("GeoPulse simulated movement routes:", rows.length);
      } catch (error) {
        console.error("Movement Arc API loading failed:", error);
        if (active) {
          setDataError("Simulated movement routes could not be loaded from the backend API.");
        }
      }
    }

    loadMovementArcs();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!mapConfigInitialized || !movementArcRows.length) return;

    store.dispatch(
      addDataToMap({
        datasets: {
          info: {
            label: "GeoPulse Simulated Movement Arcs",
            id: "movement_arcs",
          },
          data: {
            fields: [
              { name: "RouteID", type: "string" },
              { name: "SourceLatitude", type: "real" },
              { name: "SourceLongitude", type: "real" },
              { name: "TargetLatitude", type: "real" },
              { name: "TargetLongitude", type: "real" },
              { name: "StoreID", type: "string" },
              { name: "StoreName", type: "string" },
              { name: "DistanceKM", type: "real" },
              { name: "DurationMinutes", type: "real" },
              { name: "MovementType", type: "string" },
            ],
            rows: movementArcRows,
          },
        },
        options: { centerMap: false, readOnly: false },
      })
    );

    console.log("GeoPulse movement arcs added to Kepler:", movementArcRows.length);
  }, [mapConfigInitialized, movementArcRows]);

  useEffect(() => {
    if (!mapConfigInitialized || !impactResult) return;

    const candidate = impactResult.candidate;

    const candidateRows = [[
      Number(candidate.latitude),
      Number(candidate.longitude),
      "Candidate Location",
    ]];

    // Generate a true geographic catchment circle around the candidate.
    const centerLat = Number(candidate.latitude);
    const centerLng = Number(candidate.longitude);
    const radiusMeters = Number(candidateRadius);
    const earthRadius = 6371008.8;
    const angularDistance = radiusMeters / earthRadius;
    const lat1 = centerLat * Math.PI / 180;
    const lng1 = centerLng * Math.PI / 180;

    const circleRing = [];

    for (let i = 0; i <= 64; i++) {
      const bearing = (2 * Math.PI * i) / 64;

      const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(angularDistance) +
        Math.cos(lat1) * Math.sin(angularDistance) * Math.cos(bearing)
      );

      const lng2 = lng1 + Math.atan2(
        Math.sin(bearing) * Math.sin(angularDistance) * Math.cos(lat1),
        Math.cos(angularDistance) - Math.sin(lat1) * Math.sin(lat2)
      );

      circleRing.push([
        lng2 * 180 / Math.PI,
        lat2 * 180 / Math.PI,
      ]);
    }

    const catchmentFeature = {
      type: "Feature",
      properties: {
        name: "Candidate Catchment",
        radius_m: radiusMeters,
      },
      geometry: {
        type: "Polygon",
        coordinates: [circleRing],
      },
    };

    const catchmentRows = [[catchmentFeature]];

    const storeRows = impactResult.comparisons
      .filter((row) =>
        Number.isFinite(Number(row.latitude)) &&
        Number.isFinite(Number(row.longitude))
      )
      .map((row) => [
        Number(row.latitude),
        Number(row.longitude),
        row.store_id,
        row.store_name,
      ]);

    let unsubscribe = null;
    let completed = false;

    const configureImpactLayers = () => {
      if (completed) return;

      const mapState = store.getState().keplerGl?.["geopulse-map"];
      const visState = mapState?.visState;

      if (!visState) return;

      const datasets = visState.datasets || {};
      const layers = visState.layers || [];

      const storesLayer = layers.find(
        (layer) =>
          layer.config.dataId === "impact_stores" &&
          layer.type === "point"
      );

      const candidateLayer = layers.find(
        (layer) =>
          layer.config.dataId === "impact_candidate" &&
          layer.type === "point"
      );

      const catchmentLayer = layers.find(
        (layer) =>
          layer.config.dataId === "impact_catchment" &&
          layer.type === "geojson"
      );

      if (
        !datasets.impact_stores ||
        !datasets.impact_candidate ||
        !storesLayer ||
        !candidateLayer ||
        !catchmentLayer
      ) {
        return;
      }

      completed = true;

      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }

      store.dispatch(
        layerConfigChange(storesLayer, {
          label: "Existing Stores",
          color: [59, 130, 246],
          columns: {
            lat: "Latitude",
            lng: "Longitude",
          },
          isVisible: true,
          visConfig: {
            radius: 10,
            fixedRadius: true,
            opacity: 1,
            outline: true,
            thickness: 2,
            filled: true,
            billboard: false,
            allowHover: true,
          },
        })
      );

      store.dispatch(
        layerConfigChange(candidateLayer, {
          label: "Candidate Location",
          color: [239, 68, 68],
          columns: {
            lat: "Latitude",
            lng: "Longitude",
          },
          isVisible: true,
          visConfig: {
            radius: 18,
            fixedRadius: true,
            opacity: 1,
            outline: true,
            thickness: 2,
            filled: true,
            billboard: false,
            allowHover: true,
          },
        })
      );

      if (catchmentLayer) {
        store.dispatch(
          layerConfigChange(catchmentLayer, {
            label: `Candidate Catchment (${radiusMeters}m)`,
            color: [245, 158, 11],
            columns: {
              geojson: {
                value: "geojson",
                fieldIdx: 0,
              },
            },
            isVisible: true,
            visConfig: {
              opacity: 0.18,
              strokeOpacity: 0.95,
              thickness: 2,
              stroked: true,
              filled: true,
              allowHover: true,
            },
          })
        );

        console.log("GeoPulse candidate catchment configured:", radiusMeters, "m");
      } else {
        console.warn("GeoPulse catchment GeoJSON layer was not auto-created yet.");
      }

      console.log("GeoPulse impact layers configured:", {
        candidate: candidateRows.length,
        existingStores: storeRows.length,
      });
    };

    unsubscribe = store.subscribe(configureImpactLayers);

    store.dispatch(
      addDataToMap({
        datasets: [
          {
            info: {
              label: "GeoPulse Candidate Location",
              id: "impact_candidate",
            },
            data: {
              fields: [
                { name: "Latitude", type: "real" },
                { name: "Longitude", type: "real" },
                { name: "LocationName", type: "string" },
              ],
              rows: candidateRows,
            },
          },
          {
            info: {
              label: "GeoPulse Existing Stores",
              id: "impact_stores",
            },
            data: {
              fields: [
                { name: "Latitude", type: "real" },
                { name: "Longitude", type: "real" },
                { name: "StoreID", type: "string" },
                { name: "StoreName", type: "string" },
              ],
              rows: storeRows,
            },
          },
          {
            info: {
              label: "GeoPulse Candidate Catchment",
              id: "impact_catchment",
            },
            data: {
              fields: [
                {
                  name: "geojson",
                  type: "geojson",
                  analyzerType: "GEOMETRY",
                },
              ],
              rows: catchmentRows,
            },
          },
        ],
        options: {
          centerMap: false,
          readOnly: false,
          autoCreateLayers: true,
        },
      })
    );

    configureImpactLayers();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [mapConfigInitialized, impactResult]);

  useEffect(() => {
    if (!h3Rows.length) return;

    const cellMap = new Map();

    activeH3Rows
      .filter((row) => Number(row.HOUR) === mapHour)
      .forEach((row) => {
        const id = row.H3_INDEX;
        if (!id) return;

        const cell = cellMap.get(id) || {
          H3_INDEX: id,
          latSum: 0,
          lonSum: 0,
          count: 0,
          FOOTFALL: 0,
          TOTAL_PINGS: 0,
        };

        cell.latSum += Number(row.LATITUDE) || 0;
        cell.lonSum += Number(row.LONGITUDE) || 0;
        cell.count += 1;
        cell.FOOTFALL += Number(row.FOOTFALL) || 0;
        cell.TOTAL_PINGS += Number(row.TOTAL_PINGS) || 0;
        cellMap.set(id, cell);
      });

    const cellValues = Array.from(cellMap.values());
    const averageFootfall = cellValues.length
      ? cellValues.reduce((sum, cell) => sum + cell.FOOTFALL, 0) / cellValues.length
      : 0;

    const topHotspotIds = new Set(
      [...cellValues]
        .sort((a, b) => b.FOOTFALL - a.FOOTFALL)
        .slice(0, 5)
        .map((cell) => cell.H3_INDEX)
    );

    const rows = cellValues
      .filter((cell) => cell.FOOTFALL >= minFootfall)
      .map((cell) => {
        const intensity = topHotspotIds.has(cell.H3_INDEX)
          ? 3
          : cell.FOOTFALL > averageFootfall
            ? 2
            : 1;

        return [
          cell.H3_INDEX,
          cell.latSum / cell.count,
          cell.lonSum / cell.count,
          cell.FOOTFALL,
          cell.TOTAL_PINGS,
          intensity,
        ];
      });

    console.log(`GeoPulse H3 cells for hour ${mapHour}:`, rows.length);

    store.dispatch(
      addDataToMap({
        datasets: {
          info: {
            label: "GeoPulse Aggregated H3 Footfall",
            id: "h3_cells",
          },
          data: {
            fields: [
              { name: "H3_INDEX", type: "string" },
              { name: "LATITUDE", type: "real" },
              { name: "LONGITUDE", type: "real" },
              { name: "FOOTFALL", type: "integer" },
              { name: "TOTAL_PINGS", type: "integer" },
              { name: "INTENSITY", type: "integer" },
            ],
            rows,
          },
        },
        options: { centerMap: false, readOnly: false },
        ...(mapConfigInitialized ? {} : { config: parsedGeoPulseConfig }),
      })
    );

    if (!mapConfigInitialized) {
      setMapConfigInitialized(true);
    }
  }, [activeH3Rows, mapHour, minFootfall, mapConfigInitialized]);

  useEffect(() => {
    if (!isMapPlaying || !activeH3Rows.length) return;

    const timer = setInterval(() => {
      setMapHour((current) => {
        if (current >= 23) {
          setIsMapPlaying(false);
          return 23;
        }
        return current + 1;
      });
    }, 1200);

    return () => clearInterval(timer);
  }, [isMapPlaying, activeH3Rows.length]);

  async function runImpactSimulation(event) {
    event.preventDefault();
    setImpactLoading(true);
    setImpactError("");
    setImpactResult(null);

    try {
      const params = new URLSearchParams({
        latitude: candidateLatitude,
        longitude: candidateLongitude,
        radius_m: candidateRadius,
      });

      const response = await fetch(
        `/api/store-location-impact?${params}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Store location simulation failed."
        );
      }

      setImpactResult(data);
    } catch (error) {
      setImpactError(
        error.message || "Unable to calculate location impact."
      );
    } finally {
      setImpactLoading(false);
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">G</div>
          <div>
            <strong>GeoPulse</strong>
            <span>LOCATION INTELLIGENCE</span>
          </div>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <a className="side-link active" href="#overview">▦ <span>Overview</span></a>
        <a className="side-link" href="#footfall">◷ <span>Footfall Analytics</span></a>
        <a className="side-link" href="#map">⌖ <span>Geospatial Map</span></a>
        <a className="side-link" href="#cannibalization">⇄ <span>Store Overlap</span></a>
        <a className="side-link" href="#location-impact">⌖ <span>Location Simulator</span></a>
        <a className="side-link" href="#pipeline">⌘ <span>Pipeline Health</span></a>

        <div className="sidebar-bottom">
          <div className="live-indicator"><span /> DATASET LOADED</div>
          <small>GeoPulse Analytics<br />Version 1.0</small>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <span className="topbar-label">ANALYTICS WORKSPACE / OVERVIEW</span>
            <h1>Retail Mobility Dashboard</h1>
          </div>
          <div className="topbar-right">
            <span className="status-pill"><span /> Analytics Ready</span>
            <div className="avatar">GP</div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-row" id="overview">
            <div>
              <h2>Good insights start with location.</h2>
              <p>Monitor mobility patterns, store performance and customer overlap.</p>
            </div>
            <div className="date-chip">◷ &nbsp; Dataset: January 2026</div>
          </section>

          {dataError && <div className="error-banner">{dataError}</div>}

          <section className="metrics-grid">
            <MetricCard label="Total GPS Pings" value={gpsCount.toLocaleString("en-IN")} detail="Anonymized mobility records" icon="⌖" />
            <MetricCard label="Unique Devices" value={deviceCount.toLocaleString("en-IN")} detail="Distinct mobile devices" icon="◉" />
            <MetricCard label="Active Stores" value="05" detail="Retail locations monitored" icon="⌂" />
            <MetricCard label="H3 Grid Cells" value={h3Count.toLocaleString("en-IN")} detail="Unique spatial hexagons" icon="⬡" />
          </section>

          <section className="section-block" id="footfall">
            <SectionTitle
              eyebrow="MOBILITY INSIGHTS"
              title="Footfall overview"
              description="Hourly visitor activity aggregated from H3 spatial cells."
            />

            <div className="chart-grid">
              <article className="panel chart-panel wide-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Hourly footfall activity</h3>
                    <p>
                      {hourlyMode === "simulated"
                        ? "Simulated morning and evening peak-hour scenario"
                        : "24-hour visitor distribution from original dataset"}
                    </p>
                  </div>
                  <select
                    value={hourlyMode}
                    onChange={(event) => {
                      setHourlyMode(event.target.value);
                      setSelectedHour("all");
                    }}
                    aria-label="Hourly footfall data mode"
                  >
                    <option value="original">Original Data</option>
                    <option value="simulated">Simulated Peak Data</option>
                  </select>
                  <select value={selectedHour} onChange={(event) => setSelectedHour(event.target.value)}>
                    <option value="all">All 24 hours</option>
                    {hourly.map((row) => (
                      <option key={row.hourNumber} value={row.hourNumber}>{row.hour}</option>
                    ))}
                  </select>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedHourData}>
                      <defs>
                        <linearGradient id="footfallGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8875ff" stopOpacity={0.38} />
                          <stop offset="100%" stopColor="#8875ff" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#27334a" strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="hour" stroke="#8490a7" tickLine={false} axisLine={false} />
                      <YAxis stroke="#8490a7" tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ background: "#151e30", border: "1px solid #34415b", borderRadius: 10, color: "#fff" }} />
                      <Area type="monotone" dataKey="footfall" stroke="#9482ff" strokeWidth={3} fill="url(#footfallGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-footer">
                  <span>Total H3 footfall <strong>{totalHourlyFootfall.toLocaleString("en-IN")}</strong></span>
                  <span>Peak hour <strong>{peakHour}</strong></span>
                </div>
              </article>

              <article className="panel insight-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Daypart comparison</h3>
                    <p>Morning vs evening</p>
                  </div>
                </div>
                <div className="daypart-stat">
                  <span>Morning · 06:00–11:59</span>
                  <strong>{morningFootfall.toLocaleString("en-IN")}</strong>
                  <div className="progress-track"><div style={{ width: `${totalHourlyFootfall ? morningFootfall / totalHourlyFootfall * 100 : 0}%` }} /></div>
                </div>
                <div className="daypart-stat">
                  <span>Evening · 17:00–21:59</span>
                  <strong>{eveningFootfall.toLocaleString("en-IN")}</strong>
                  <div className="progress-track evening"><div style={{ width: `${totalHourlyFootfall ? eveningFootfall / totalHourlyFootfall * 100 : 0}%` }} /></div>
                </div>
                <div className="insight-note">
                  <span>◈</span>
                  <p>Peak observed hour: <strong>{peakHour}</strong>. Use the hourly selector to inspect individual time slots.</p>
                </div>
              </article>
            </div>
          </section>

          <section className="section-block">
            <SectionTitle
              eyebrow="STORE PERFORMANCE"
              title="Store-wise visitor comparison"
              description="Unique visitors recorded for each retail catchment."
            />
            <article className="panel chart-panel">
              <div className="panel-heading">
                <div><h3>Visitors by store</h3><p>Store-level footfall summary</p></div>
                <span className="small-tag">5 LOCATIONS</span>
              </div>
              <div className="chart-area store-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={storeFootfall} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                    <CartesianGrid stroke="#27334a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="id" stroke="#8490a7" tickLine={false} axisLine={false} />
                    <YAxis stroke="#8490a7" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "#151e30", border: "1px solid #34415b", borderRadius: 10, color: "#fff" }} />
                    <Bar dataKey="visitors" name="Visitors" fill="#7c6cff" radius={[7, 7, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="store-summary">
                {storeFootfall.map((store, index) => (
                  <div className="store-summary-item" key={store.id}>
                    <span className="store-dot" style={{ background: COLORS[index] }} />
                    <span>{store.store}</span>
                    <strong>{store.visitors}</strong>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="section-block" id="cannibalization">
            <SectionTitle
              eyebrow="COMPETITIVE PROXIMITY"
              title="Store cannibalization"
              description="Understand visitor overlap between nearby store pairs."
            />
            <div className="chart-grid">
              <article className="panel chart-panel wide-panel">
                <div className="panel-heading">
                  <div><h3>Overlap percentage</h3><p>Store pair cannibalization rate</p></div>
                  <span className="small-tag">10 PAIRS</span>
                </div>
                <div className="chart-area">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={cannibalization} layout="vertical" margin={{ top: 5, right: 25, left: 12, bottom: 5 }}>
                      <CartesianGrid stroke="#27334a" strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" stroke="#8490a7" tickLine={false} axisLine={false} unit="%" />
                      <YAxis type="category" dataKey="STORE_A" stroke="#8490a7" tickLine={false} axisLine={false} width={82} />
                      <Tooltip
                        formatter={(value) => [`${value}%`, "Cannibalization"]}
                        labelFormatter={(label, payload) => payload?.[0]?.payload ? `${label} ↔ ${payload[0].payload.STORE_B}` : label}
                        contentStyle={{ background: "#151e30", border: "1px solid #34415b", borderRadius: 10, color: "#fff" }}
                      />
                      <Bar dataKey="percentage" name="Overlap" fill="#21c7a8" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>

              <article className="panel insight-panel">
                <div className="panel-heading"><div><h3>Highest overlap</h3><p>Most significant store pair</p></div></div>
                {cannibalization[0] ? (
                  <>
                    <div className="overlap-value">{cannibalization[0].percentage.toFixed(2)}<small>%</small></div>
                    <div className="overlap-pair">{cannibalization[0].STORE_A} <span>↔</span> {cannibalization[0].STORE_B}</div>
                    <div className="overlap-divider" />
                    <div className="overlap-detail"><span>Shared visitors</span><strong>{cannibalization[0].shared}</strong></div>
                  </>
                ) : <p>Loading store pair analysis...</p>}
              </article>
            </div>

            <article className="panel table-panel">
              <div className="panel-heading"><div><h3>Store pair details</h3><p>All analyzed store combinations</p></div></div>
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Store A</th><th>Store B</th><th>Visitors A</th><th>Visitors B</th><th>Shared Visitors</th><th>Overlap</th></tr></thead>
                  <tbody>
                    {cannibalization.map((row, index) => (
                      <tr key={`${row.STORE_A}-${row.STORE_B}-${index}`}>
                        <td>{row.STORE_A}</td>
                        <td>{row.STORE_B}</td>
                        <td>{row.STORE_A_VISITORS}</td>
                        <td>{row.STORE_B_VISITORS}</td>
                        <td>{row.SHARED_VISITORS}</td>
                        <td><span className="percentage-pill">{row.percentage.toFixed(2)}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </section>


          <section className="section-block" id="location-impact">
            <SectionTitle
              eyebrow="LOCATION PLANNING"
              title="Store Location Impact Simulator"
              description="Evaluate a candidate store location against existing store catchments."
            />

            <article className="panel impact-panel">
              <div className="panel-heading">
                <div>
                  <h3>Candidate location details</h3>
                  <p>Enter coordinates to estimate nearby device presence.</p>
                </div>
                <span className="small-tag">500M CATCHMENT</span>
              </div>

              <form className="impact-form" onSubmit={runImpactSimulation}>
                <label>
                  Latitude
                  <input
                    type="number"
                    step="any"
                    min="-90"
                    max="90"
                    required
                    value={candidateLatitude}
                    onChange={(event) => setCandidateLatitude(event.target.value)}
                    placeholder="e.g. 11.025"
                  />
                </label>

                <label>
                  Longitude
                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    required
                    value={candidateLongitude}
                    onChange={(event) => setCandidateLongitude(event.target.value)}
                    placeholder="e.g. 76.985"
                  />
                </label>

                <label>
                  Catchment radius (metres)
                  <input
                    type="number"
                    min="100"
                    max="2000"
                    step="50"
                    required
                    value={candidateRadius}
                    onChange={(event) => setCandidateRadius(event.target.value)}
                  />
                </label>

                <button
                  className="impact-submit"
                  type="submit"
                  disabled={impactLoading}
                >
                  {impactLoading ? "Analyzing..." : "Analyze Location"}
                </button>
              </form>

              {impactError && (
                <div className="error-banner">{impactError}</div>
              )}

              {impactResult && (
                <div className="impact-results">
                  <div className="impact-result-heading">
                    <div>
                      <span className="eyebrow">SIMULATION RESULT</span>
                      <h3>Candidate site analysis</h3>
                    </div>
                    <span className="small-tag">{impactResult.status}</span>
                  </div>

                  <div className="metrics-grid impact-metrics">
                    <MetricCard
                      label="Estimated Unique Visitors"
                      value={impactResult.candidate.estimated_unique_visitors.toLocaleString("en-IN")}
                      detail="Distinct devices within candidate catchment"
                      icon="◉"
                    />
                    <MetricCard
                      label="Catchment Radius"
                      value={`${impactResult.candidate.radius_m} m`}
                      detail="Candidate site coverage"
                      icon="⌖"
                    />
                    <MetricCard
                      label="Stores Compared"
                      value={impactResult.existing_store_count}
                      detail="Existing retail locations"
                      icon="⌂"
                    />
                  </div>

                  <div className="panel-heading impact-table-heading">
                    <div>
                      <h3>Existing store overlap comparison</h3>
                      <p>Ranked by Jaccard overlap percentage.</p>
                    </div>
                  </div>

                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Existing Store</th>
                          <th>Existing Visitors</th>
                          <th>Shared Visitors</th>
                          <th>Candidate Overlap</th>
                          <th>Jaccard Overlap</th>
                        </tr>
                      </thead>
                      <tbody>
                        {impactResult.comparisons.map((row) => (
                          <tr key={row.store_id}>
                            <td>{row.store_name}</td>
                            <td>{row.existing_visitors}</td>
                            <td>{row.shared_visitors}</td>
                            <td>
                              <span className="percentage-pill">
                                {row.candidate_overlap_percentage.toFixed(2)}%
                              </span>
                            </td>
                            <td>
                              <span className="percentage-pill">
                                {row.overlap_percentage.toFixed(2)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <p className="impact-disclaimer">
                    <strong>Method:</strong> {impactResult.method}. {impactResult.note}
                  </p>
                </div>
              )}
            </article>
          </section>

          <section className="section-block" id="map">
            <SectionTitle
              eyebrow="SPATIAL EXPLORATION"
              title="Interactive geospatial map"
              description="Explore anonymized GPS pings, simulated movement routes and 3D H3 footfall hexagons."
            />
            <article className="panel map-panel">
              <div className="map-toolbar">
                <div>
                  <span className="legend-dot gps-dot" /> GPS pings
                  <span className="legend-dot h3-dot" /> H3 footfall
                  <span className="legend-dot arc-dot" /> Simulated routes ({movementArcCount})
                </div>
                <span className="small-tag">3D MAP VIEW</span>
              </div>
              <div className="map-hour-metrics metrics-grid">
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Active H3 Cells</span>
                    <span className="metric-icon">⬡</span>
                  </div>
                  <div className="metric-value">{mapHourMetrics.activeCells.toLocaleString("en-IN")}</div>
                  <div className="metric-detail">Active cells at {String(mapHour).padStart(2, "0")}:00</div>
                </div>
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Total Footfall</span>
                    <span className="metric-icon">♟</span>
                  </div>
                  <div className="metric-value">{mapHourMetrics.totalFootfall.toLocaleString("en-IN")}</div>
                  <div className="metric-detail">Visitors during selected hour</div>
                </div>
                <div className="metric-card">
                  <div className="metric-top">
                    <span>Total GPS Pings</span>
                    <span className="metric-icon">⌖</span>
                  </div>
                  <div className="metric-value">{mapHourMetrics.totalPings.toLocaleString("en-IN")}</div>
                  <div className="metric-detail">GPS records during selected hour</div>
                </div>
              </div>
              <div className="hotspot-panel">
                <div className="hotspot-heading">
                  <div>
                    <h3>Hourly Footfall Hotspots</h3>
                    <p>Top high-activity H3 locations at {String(mapHour).padStart(2, "0")}:00</p>
                  </div>
                  <span className="hotspot-count">{hourlyHotspots.length} HOTSPOTS</span>
                </div>
                {hourlyHotspots.length > 0 ? (
                  <div className="hotspot-list">
                    {hourlyHotspots.map((spot, index) => (
                      <div className="hotspot-item" key={spot.id}>
                        <div className="hotspot-rank">{index + 1}</div>
                        <div className="hotspot-location">
                          <strong>{spot.id}</strong>
                          <span>{spot.latitude.toFixed(5)}, {spot.longitude.toFixed(5)}</span>
                        </div>
                        <div className="hotspot-stats">
                          <strong>{spot.footfall.toLocaleString("en-IN")}</strong>
                          <span>Footfall</span>
                        </div>
                        <div className="hotspot-stats">
                          <strong>{spot.pings.toLocaleString("en-IN")}</strong>
                          <span>GPS pings</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="hotspot-empty">No hotspot records available for this hour.</p>
                )}
              </div>
              <div className="store-map-filter">
                <label htmlFor="store-map-select">FILTER BY STORE</label>
                <select
                  id="store-map-select"
                  value={selectedStore}
                  onChange={(event) => {
                    setIsMapPlaying(false);
                    setMapHour(0);
                    setMinFootfall(1);
                    setSelectedStore(event.target.value);
                  }}
                >
                  <option value="all">All Stores — Full City View</option>
                  <option value="STORE001">City Center Store</option>
                  <option value="STORE002">North Zone Store</option>
                  <option value="STORE003">East Zone Store</option>
                  <option value="STORE004">South Zone Store</option>
                  <option value="STORE005">West Zone Store</option>
                </select>
              </div>
              <div className="map-hour-controls">
                <div className="map-hour-heading">
                  <span>HOURLY MAP PLAYBACK</span>
                  <strong>{String(mapHour).padStart(2, "0")}:00</strong>
                </div>
                <input
                  className="map-hour-slider"
                  type="range"
                  min="0"
                  max="23"
                  step="1"
                  value={mapHour}
                  onChange={(event) => {
                    setIsMapPlaying(false);
                    setMapHour(Number(event.target.value));
                  }}
                  aria-label="Select map hour"
                />
                <div className="map-hour-actions">
                  <button
                    type="button"
                    onClick={() => setIsMapPlaying((playing) => !playing)}
                  >
                    {isMapPlaying ? "Pause" : "Play"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMapPlaying(false);
                      setMapHour(0);
                    }}
                  >
                    Reset
                  </button>
                  <span>00:00 – 23:00</span>
                </div>
              </div>
              <div className="footfall-filter">
                <div className="footfall-filter-heading">
                  <span>MINIMUM FOOTFALL FILTER</span>
                  <strong>{minFootfall} visitors</strong>
                </div>
                <input
                  className="footfall-filter-slider"
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  value={minFootfall}
                  onChange={(event) => setMinFootfall(Number(event.target.value))}
                  aria-label="Minimum footfall filter"
                />
                <div className="footfall-filter-range">
                  <span>Show all cells (1)</span>
                  <button type="button" onClick={() => setMinFootfall(1)}>
                    Reset filter
                  </button>
                  <span>High activity (24)</span>
                </div>
              </div>
              <div className="h3-intensity-legend">
                <span className="intensity-legend-title">FOOTFALL INTENSITY</span>
                <div className="intensity-legend-item">
                  <span className="intensity-dot low"></span>
                  <span>LOW</span>
                </div>
                <div className="intensity-legend-item">
                  <span className="intensity-dot medium"></span>
                  <span>MEDIUM</span>
                </div>
                <div className="intensity-legend-item">
                  <span className="intensity-dot high"></span>
                  <span>HIGH</span>
                </div>
              </div>
              <div className="kepler-map">
                <KeplerGl
                  id="geopulse-map"
                  width={780}
                  height={620}
                  appName="GeoPulse"
                />
              </div>
            </article>
          </section>

          <section className="section-block" id="pipeline">
            <SectionTitle
              eyebrow="DATA ENGINEERING"
              title="Pipeline & spatial audit"
              description="Latest validated processing metrics from the GeoPulse pipeline."
            />
            <div className="pipeline-grid">
              <article className="panel pipeline-card">
                <div className="pipeline-title"><span className="pipeline-check">✓</span><div><h3>Airflow DAG</h3><p>geopulse_pipeline</p></div><span className="success-label">SUCCESS</span></div>
                <div className="pipeline-steps">
                  <div><span>✓</span> PySpark spatial audit</div>
                  <div><span>✓</span> H3 footfall generation</div>
                  <div><span>✓</span> dbt transformations</div>
                </div>
                <div className="pipeline-foot">Last validated run · 10 Dec 2026</div>
              </article>

              <article className="panel audit-card">
                <div className="panel-heading"><div><h3>Apache Sedona audit</h3><p>Large-scale spatial processing validation</p></div><span className="success-label">NO OOM</span></div>
                <div className="audit-grid">
                  <div><strong>2M</strong><span>GPS records processed</span></div>
                  <div><strong>30,020</strong><span>Matched GPS points</span></div>
                  <div><strong>15,440</strong><span>Unique devices</span></div>
                  <div><strong>19.95s</strong><span>Execution time</span></div>
                </div>
                <div className="pipeline-foot">5 stores loaded · Execution status: SUCCESS</div>
              </article>
            </div>
          </section>

          <footer className="footer">
            <span>GeoPulse · Hyper-Local Retail Mobility Analytics</span>
            <span>{loading ? "Loading dashboard data..." : "All API datasets loaded"} · Built with React, Kepler.gl, Snowflake & dbt</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <GeoPulseDashboard />
    </Provider>
  );
}

export default App;