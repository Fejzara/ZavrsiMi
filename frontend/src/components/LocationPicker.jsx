import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const formatAddress = (data) => {
  const city = data.address?.city || data.address?.town || data.address?.village || "";
  const road = data.address?.road || data.address?.pedestrian || "";
  const houseNumber = data.address?.house_number || "";

  if (city && road && houseNumber) return `${city}, ${road} ${houseNumber}`;
  if (city && road) return `${city}, ${road}`;
  return data.display_name;
};

function MapCenterSetter({ center }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 13);
  }, [center]);
  return null;
}

function MarkerPicker({ onLocationSelect, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${e.latlng.lat}&lon=${e.latlng.lng}&format=json`)
        .then((res) => res.json())
        .then((data) => {
          onLocationSelect({
            lat: e.latlng.lat,
            lng: e.latlng.lng,
            address: formatAddress(data),
          });
        });
    },
  });
  return null;
}

function LocationPicker({ onLocationSelect }) {
  const [position, setPosition] = useState(null);
  const [selected, setSelected] = useState(null);
  const [center, setCenter] = useState([43.8563, 18.4131]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setCenter([latitude, longitude]);
          setPosition({ lat: latitude, lng: longitude });
          setLoading(false);
        },
        () => setLoading(false)
      );
    } else {
      setLoading(false);
    }
  }, []);

  const handleSearch = async () => {
    if (!query) return;
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1`
    );
    const data = await res.json();
    if (data.length > 0) {
      const { lat, lon } = data[0];
      const newPos = { lat: parseFloat(lat), lng: parseFloat(lon) };
      setCenter([parseFloat(lat), parseFloat(lon)]);
      setPosition(newPos);
      const location = {
        lat: parseFloat(lat),
        lng: parseFloat(lon),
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

  if (loading) return <div className="skeleton h-48 w-full rounded-xl" />;

  return (
    <div className="space-y-2">
      {/* SEARCH BOX */}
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

      {/* MAPA */}
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: "200px", width: "100%" }}
        className="rounded-xl overflow-hidden"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapCenterSetter center={center} />
        <MarkerPicker onLocationSelect={handleSelect} setPosition={setPosition} />
        {position && <Marker position={[position.lat, position.lng]} />}
      </MapContainer>

      {selected && (
        <p className="text-xs text-base-content/60">
          📍 {selected.address}
        </p>
      )}
    </div>
  );
}

export default LocationPicker;