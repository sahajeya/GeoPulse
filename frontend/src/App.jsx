import { useEffect, useState, useMemo } from "react";
import Papa from "papaparse";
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
import { addDataToMap } from "@kepler.gl/actions";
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
              radius: 10,
              fixedRadius: false,
              opacity: 0.8,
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
              enable3d: false,
              sizeRange: [0, 100],
              coverageRange: [0, 1],
              elevationScale: 1,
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
              name: "FOOTFALL",
              type: "integer",
            },
            colorScale: "quantile",
            strokeColorField: null,
            strokeColorScale: "quantile",
            sizeField: null,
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
      pitch: 0,
      zoom: 10.11289728450499,
      isSplit: false,
      isViewportSynced: true,
      isZoomLocked: false,
      splitMapViewports: [],
      maxPitch: 60,
      mapSplitMode: "SINGLE_MAP",
      swipeComparePercentage: 50,
      mapViewMode: "MODE_2D",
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

const parsedGeoPulseConfig =
  KeplerGlSchema.parseSavedConfig(geopulseMapConfig);


const STORE_FOOTFALL = [
  { store: "City Center", id: "STORE001", visitors: 286 },
  { store: "North Zone", id: "STORE002", visitors: 307 },
  { store: "East Zone", id: "STORE003", visitors: 251 },
  { store: "South Zone", id: "STORE004", visitors: 140 },
  { store: "West Zone", id: "STORE005", visitors: 307 },
];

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
  const [cannibalization, setCannibalization] = useState([]);
  const [gpsCount, setGpsCount] = useState(100000);
  const [deviceCount, setDeviceCount] = useState(1000);
  const [h3Count, setH3Count] = useState(351);
  const [loading, setLoading] = useState(true);
  const [selectedHour, setSelectedHour] = useState("all");
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    let active = true;

    const parseCsv = (url) =>
      new Promise((resolve, reject) => {
        Papa.parse(url, {
          download: true,
          header: true,
          skipEmptyLines: true,
          complete: (result) => resolve(result.data),
          error: reject,
        });
      });

    async function loadDashboardData() {
      try {
        const [h3Rows, cannRows, gpsRows] = await Promise.all([
          parseCsv("/h3_footfall.csv"),
          parseCsv("/store_cannibalization.csv"),
          parseCsv("/mobile_gps_pings.csv"),
        ]);

        if (!active) return;

        const hourMap = new Map();

        h3Rows.forEach((row) => {
          const hour = Number(row.HOUR);
          const footfall = Number(row.FOOTFALL) || 0;
          hourMap.set(hour, (hourMap.get(hour) || 0) + footfall);
        });

        setHourly(
          Array.from({ length: 24 }, (_, hour) => ({
            hour: `${String(hour).padStart(2, "0")}:00`,
            hourNumber: hour,
            footfall: hourMap.get(hour) || 0,
          }))
        );

        setCannibalization(
          cannRows
            .map((row) => ({
              ...row,
              percentage: Number(row.CANNIBALIZATION_PERCENT) || 0,
              shared: Number(row.SHARED_VISITORS) || 0,
            }))
            .sort((a, b) => b.percentage - a.percentage)
        );

        setGpsCount(gpsRows.length);
        setDeviceCount(new Set(gpsRows.map((row) => row.DeviceID)).size);
        setH3Count(new Set(h3Rows.map((row) => row.H3_INDEX)).size);
        setLoading(false);
      } catch (error) {
        console.error("Dashboard data loading failed:", error);
        if (active) {
          setDataError("Some dashboard data could not be loaded. Check CSV files in public folder.");
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  const totalHourlyFootfall = useMemo(
    () => hourly.reduce((sum, row) => sum + row.footfall, 0),
    [hourly]
  );

  const selectedHourData = useMemo(() => {
    if (selectedHour === "all") return hourly;
    return hourly.filter((row) => row.hourNumber === Number(selectedHour));
  }, [hourly, selectedHour]);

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
    Papa.parse("/mobile_gps_pings.csv", {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data.map((row) => [
          row.DeviceID,
          Number(row.Latitude),
          Number(row.Longitude),
          row.Timestamp,
        ]);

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
      },
    });
  }, []);

  useEffect(() => {
    Papa.parse("/h3_footfall.csv", {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const cellMap = new Map();

        results.data.forEach((row) => {
          const id = row.H3_INDEX;
          if (!id) return;

          const current = cellMap.get(id) || {
            H3_INDEX: id,
            latSum: 0,
            lonSum: 0,
            count: 0,
            FOOTFALL: 0,
            TOTAL_PINGS: 0,
          };

          current.latSum += Number(row.LATITUDE) || 0;
          current.lonSum += Number(row.LONGITUDE) || 0;
          current.count += 1;
          current.FOOTFALL += Number(row.FOOTFALL) || 0;
          current.TOTAL_PINGS += Number(row.TOTAL_PINGS) || 0;

          cellMap.set(id, current);
        });

        const rows = Array.from(cellMap.values()).map((cell) => [
          cell.H3_INDEX,
          cell.latSum / cell.count,
          cell.lonSum / cell.count,
          cell.FOOTFALL,
          cell.TOTAL_PINGS,
        ]);

        console.log("GeoPulse map H3 cells:", rows.length);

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
                ],
                rows,
              },
            },
            options: { centerMap: false, readOnly: false },
            config: parsedGeoPulseConfig,
          })
        );
      },
      error: (error) => console.error("H3 map CSV loading failed:", error),
    });
  }, []);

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
                    <p>24-hour visitor distribution</p>
                  </div>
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
                  <BarChart data={STORE_FOOTFALL} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                    <CartesianGrid stroke="#27334a" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="id" stroke="#8490a7" tickLine={false} axisLine={false} />
                    <YAxis stroke="#8490a7" tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: "#151e30", border: "1px solid #34415b", borderRadius: 10, color: "#fff" }} />
                    <Bar dataKey="visitors" name="Visitors" fill="#7c6cff" radius={[7, 7, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="store-summary">
                {STORE_FOOTFALL.map((store, index) => (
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

          <section className="section-block" id="map">
            <SectionTitle
              eyebrow="SPATIAL EXPLORATION"
              title="Interactive geospatial map"
              description="Explore anonymized GPS points and 3D H3 footfall hexagons."
            />
            <article className="panel map-panel">
              <div className="map-toolbar">
                <div><span className="legend-dot gps-dot" /> GPS pings <span className="legend-dot h3-dot" /> H3 footfall</div>
                <span className="small-tag">3D MAP VIEW</span>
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
            <span>{loading ? "Loading dashboard data..." : "All CSV datasets loaded"} · Built with React, Kepler.gl, Snowflake & dbt</span>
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