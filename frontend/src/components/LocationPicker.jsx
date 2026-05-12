import { useState, useEffect, useRef } from "react";
import Map, { Marker } from "react-map-gl/mapbox";
import { MapPinCheckInsideIcon } from "lucide-react";
import { MAPBOX_ACCESS_TOKEN, MAPBOX_STYLE } from "../lib/mapbox";
import MapboxTokenHint from "./MapboxTokenHint";

const formatAddress = (data) => {
  const city = data.address?.city || data.address?.town || data.address?.village || "";
  const road = data.address?.road || data.address?.pedestrian || "";
  const houseNumber = data.address?.house_number || "";

  if (city && road && houseNumber) return `${city}, ${road} ${houseNumber}`;
  if (city && road) return `${city}, ${road}`;
  return data.display_name;
};

const DEFAULT_CENTER = { lat: 43.8563, lng: 18.4131 };

function LocationPicker({ onLocationSelect }) {
  const mapRef = useRef(null);
  const skipNextFlyRef = useRef(true);

  const [position, setPosition] = useState(null);
  const [selected, setSelected] = useState(null);
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [loading, setLoading] = useState(
    () => typeof navigator !== "undefined" && !!navigator.geolocation
  );
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setCenter({ lat, lng });
        setPosition({ lat, lng });
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, []);

  useEffect(() => {
    if (loading || !MAPBOX_ACCESS_TOKEN) return;
    const map = mapRef.current;
    if (!map) return;
    if (skipNextFlyRef.current) {
      skipNextFlyRef.current = false;
      return;
    }
    map.flyTo({ center: [center.lng, center.lat], zoom: 13, duration: 900 });
  }, [center.lat, center.lng, loading]);

  const handleSearch = async () => {
    if (!query) return;
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`
    );
    const data = await res.json();
    if (data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lng = parseFloat(data[0].lon);
      const newPos = { lat, lng };
      setCenter(newPos);
      setPosition(newPos);
      const location = {
        lat,
        lng,
        address: formatAddress(data[0]),
      };
      setSelected(location);
      onLocationSelect(location);
    }
  };

  const handleSelect = (location) => {
    setSelected(location);
    setPosition({ lat: location.lat, lng: location.lng });
    onLocationSelect(location);
  };

  const handleMapClick = (e) => {
    const { lng, lat } = e.lngLat;
    setPosition({ lat, lng });
    fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
    )
      .then((res) => res.json())
      .then((data) => {
        handleSelect({
          lat,
          lng,
          address: formatAddress(data),
        });
      });
  };

  if (loading) return <div className="skeleton h-48 w-full rounded-xl" />;

  if (!MAPBOX_ACCESS_TOKEN) {
    return (
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Pretraži ulicu ili mjesto..."
            className="input input-bordered input-sm flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button type="button" className="btn btn-sm btn-primary" onClick={handleSearch}>
            Traži
          </button>
        </div>
        <MapboxTokenHint />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Pretraži ulicu ili mjesto..."
          className="input input-bordered input-sm flex-1"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
        />
        <button type="button" className="btn btn-sm btn-primary" onClick={handleSearch}>
          Traži
        </button>
      </div>

      <div className="h-[200px] w-full overflow-hidden rounded-xl">
        <Map
          ref={mapRef}
          mapboxAccessToken={MAPBOX_ACCESS_TOKEN}
          mapStyle={MAPBOX_STYLE}
          initialViewState={{
            longitude: center.lng,
            latitude: center.lat,
            zoom: 13,
          }}
          style={{ width: "100%", height: "100%" }}
          onClick={handleMapClick}
        >
          {position && (
            <Marker longitude={position.lng} latitude={position.lat} anchor="bottom">
              <MapPinCheckInsideIcon
                className="size-8 text-primary drop-shadow-md shrink-0"
                strokeWidth={2.25}
              />
            </Marker>
          )}
        </Map>
      </div>

      {selected && (
        <p className="text-xs text-base-content/60">📍 {selected.address}</p>
      )}
    </div>
  );
}

export default LocationPicker;
