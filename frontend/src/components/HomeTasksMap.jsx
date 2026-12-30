import { useRef, useEffect, useCallback, useState, useMemo } from "react";
import { Link } from "react-router";
import { MapPinCheckInsideIcon } from "lucide-react";
import Map, { Marker, Popup } from "react-map-gl/mapbox";
import { MAPBOX_ACCESS_TOKEN, MAPBOX_STYLE } from "../lib/mapbox";
import MapboxTokenHint from "./MapboxTokenHint";

/**
 * 1. KONSTANTE ZA OGRANIČENJE NA BIH
 * BIH_BOUNDS sprečava korisnika da skrola van države.
 * DEFAULT_VIEW postavlja fokus tačno na centar BiH.
 */
const BIH_BOUNDS = [
  [15.72, 42.55], // Jugozapad
  [19.65, 45.22]  // Sjeveroistok
];

const DEFAULT_VIEW = {
    longitude: 17.83, // Sredina BiH (istok-zapad)
    latitude: 44.15,  // Sredina BiH (sjever-jug)
    zoom: 7,          // 7 ili 8 je idealno da se vidi cijela BiH
};

// Funkcija za izračunavanje granica na osnovu markera (zadržana tvoja logika)
function boundsFromLngLats(points) {
  if (points.length === 0) return null;
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const [lng, lat] of points) {
    minLng = Math.min(minLng, lng);
    minLat = Math.min(minLat, lat);
    maxLng = Math.max(maxLng, lng);
    maxLat = Math.max(maxLat, lat);
  }
  if (!Number.isFinite(minLng)) return null;
  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
}

function runFitBounds(map, tasksWithCoords, userLat, userLng) {
  if (!map) return;

  const pts = tasksWithCoords.map((t) => [t.longitude, t.latitude]);
  if (userLng != null && userLat != null) {
    pts.push([userLng, userLat]);
  }

  if (pts.length === 0) {
    map.flyTo({
      center: [DEFAULT_VIEW.longitude, DEFAULT_VIEW.latitude],
      zoom: DEFAULT_VIEW.zoom,
      duration: 500,
    });
    return;
  }

  const b = boundsFromLngLats(pts);
  if (!b) return;

  const [[minLng, minLat], [maxLng, maxLat]] = b;
  const same = minLng === maxLng && minLat === maxLat;
  if (same) {
    map.flyTo({
      center: [minLng, minLat],
      zoom: pts.length === 1 ? 12 : 11,
      duration: 600,
    });
    return;
  }

  map.fitBounds(b, { padding: 72, maxZoom: 14, duration: 700 });
}

function TaskHoverPreview({ task, onNavigate }) {
  return (
    <div
      className="card card-compact w-64 max-w-[85vw] bg-base-100 text-base-content shadow-xl border border-base-300"
      onMouseEnter={onNavigate.clearClose}
      onMouseLeave={onNavigate.scheduleClose}
    >
      <div className="card-body gap-1 p-3">
  {/* Kontejner za bedževe koji ih reda horizontalno */}
      <div className="flex flex-wrap items-center gap-2 mb-1">
        {task.category && (
          <span className="badge badge-primary badge-outline badge-xs px-1 py-1 h-auto">
            {task.category}
          </span>
        )}
           {task.status==="open" && (
          <span className="badge badge-success badge-outline badge-xs px-1 py-1 h-auto">
            Otvoreno
          </span>
        )}
        {task.status==="assigned" && (
          <span className="badge badge-warning badge-outline badge-xs px-1 py-1 h-auto">
            Dodijeljeno
          </span>
        )}
        {task.status==="completed" && (
          <span className="badge badge-error badge-outline badge-xs px-1 py-1 h-auto">
            Završeno
          </span>
        )}
      </div>
        
        <h3 className="card-title text-sm leading-tight line-clamp-2">{task.title}</h3>
        {task.description && (
          <p className="text-xs text-base-content/60 line-clamp-2">{task.description}</p>
        )}
        <div className="flex items-center justify-between pt-1">
          <span className="font-bold text-primary text-sm">{task.budget} KM</span>
          <Link
            to={`/task/${task.id}`}
            className="btn btn-primary btn-xs"
            onMouseDown={onNavigate.clearClose}
          >
            Otvori
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomeTasksMap({ tasks, userLat, userLng, variant = "default" }) {
  const mapRef = useRef(null);
  const closeTimer = useRef(null);
  const [hovered, setHovered] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const frameClass = useMemo(
    () =>
      variant === "hero"
        ? "min-h-[min(82vh,680px)] h-[min(82vh,680px)]"
        : "min-h-[min(70vh,560px)] h-[min(70vh,560px)]",
    [variant]
  );

  const tasksWithCoords = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.latitude != null &&
          t.longitude != null &&
          Number.isFinite(t.latitude) &&
          Number.isFinite(t.longitude)
      ),
    [tasks]
  );

  const fitKey = useMemo(
    () =>
      tasksWithCoords.map((t) => `${t.id}:${t.latitude}:${t.longitude}`).join("|") +
      `|u:${userLat},${userLng}`,
    [tasksWithCoords, userLat, userLng]
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setHovered(null), 200);
  }, [clearCloseTimer]);

  const openHover = useCallback(
    (task) => {
      clearCloseTimer();
      setHovered(task);
    },
    [clearCloseTimer]
  );

  const handleMarkerClick = useCallback((task) => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo({
      center: [task.longitude, task.latitude],
      zoom: 13,
      duration: 800,
      essential: true
    });

    openHover(task);
  }, [openHover]);

  const navHandlers = useMemo(
    () => ({ clearClose: clearCloseTimer, scheduleClose }),
    [clearCloseTimer, scheduleClose]
  );

  const onMapLoad = useCallback(() => {
    setMapLoaded(true);
  }, []);

  useEffect(() => {
    if (!mapLoaded) return;
    const map = mapRef.current;
    if (!map) return;
    runFitBounds(map, tasksWithCoords, userLat, userLng);
  }, [mapLoaded, fitKey, tasksWithCoords, userLat, userLng]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  if (!MAPBOX_ACCESS_TOKEN) {
    return (
      <div className={`w-full ${frameClass} rounded-box overflow-hidden border border-base-300`}>
        <MapboxTokenHint />
      </div>
    );
  }

  return (
    <div className={`w-full ${frameClass} rounded-box overflow-hidden border border-base-300 relative`}>
      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_ACCESS_TOKEN}
        mapStyle={MAPBOX_STYLE}
        initialViewState={DEFAULT_VIEW}
        
        /* IMPLEMENTACIJA OGRANIČENJA */
       maxBounds={BIH_BOUNDS}
       minZoom={7}          // Sprečava preveliki zoom-out (da se ne vidi previše crnine okolo)
        
        style={{ width: "100%", height: "100%" }}
        onLoad={onMapLoad}
      >
        {/* Korisnikova lokacija */}
        {userLng != null && userLat != null && (
          <Marker longitude={userLng} latitude={userLat} anchor="center">
            <div
              className="h-4 w-4 rounded-full border-2 border-white bg-info shadow-md"
              title="Tvoja lokacija"
            />
          </Marker>
        )}

        {/* Markeri zadataka na platformi SREDI */}
        {tasksWithCoords.map((task) => (
          <Marker key={task.id} longitude={task.longitude} latitude={task.latitude} anchor="bottom">
            <div
              role="button"
              tabIndex={0}
              className="cursor-pointer"
              onMouseEnter={() => openHover(task)}
              onMouseLeave={scheduleClose}
              onFocus={() => openHover(task)}
              onBlur={scheduleClose}
              onClick={() => handleMarkerClick(task)}
            >
            {task.status === "open" && (
              <MapPinCheckInsideIcon
                className="size-8 text-green-500 drop-shadow-md shrink-0"
                strokeWidth={2.25}
              />
            )}
            {task.status === "assigned" && (
              <MapPinCheckInsideIcon
                className="size-8 text-yellow-300 drop-shadow-md shrink-0"
                strokeWidth={2.25}
              />
            )}
            </div>
          </Marker>
        ))}

        {/* Popup za pregled zadatka */}
        {hovered && (
          <Popup
            longitude={hovered.longitude}
            latitude={hovered.latitude}
            anchor="bottom"
            offset={18}
            closeButton={false}
            closeOnClick={false}
            maxWidth="320px"
            onClose={() => setHovered(null)}
          >
            <TaskHoverPreview task={hovered} onNavigate={navHandlers} />
          </Popup>
        )}
      </Map>
    </div>
  );
}