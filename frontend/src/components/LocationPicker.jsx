import { useState, useEffect, useRef, useCallback } from "react";
import Map, { Marker } from "react-map-gl/mapbox";
import { MapPinCheckInsideIcon, SearchIcon } from "lucide-react";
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
  
  // States
  const [position, setPosition] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(
    () => typeof navigator !== "undefined" && !!navigator.geolocation
  );
  const [query, setQuery] = useState("");

  // Inicijalna geolokacija korisnika
  useEffect(() => {
    if (!navigator.geolocation) {
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition({ lat, lng });
        setLoading(false);
        // Centriraj mapu na korisnika odmah
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 14 });
      },
      () => setLoading(false)
    );
  }, []);

  // Funkcija za pomjeranje kamere (Fly To)
  const flyToLocation = useCallback((lat, lng) => {
    mapRef.current?.flyTo({
      center: [lng, lat],
      zoom: 15,
      duration: 1000,
      essential: true
    });
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1&addressdetails=1&countrycodes=ba`
      );
      const data = await res.json();
      
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        const newPos = { lat, lng };
        const addressName = formatAddress(data[0]);

        setPosition(newPos);
        setSelected({ lat, lng, address: addressName });
        onLocationSelect({ lat, lng, address: addressName });
        
        // Animacija pomjeranja mape na nađenu adresu
        flyToLocation(lat, lng);
      }
    } catch (error) {
      console.error("Greška pri pretrazi:", error);
    }
  };

  const handleMapClick = (e) => {
    const { lng, lat } = e.lngLat;
    setPosition({ lat, lng });
    
    fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`
    )
      .then((res) => res.json())
      .then((data) => {
        const addressName = formatAddress(data);
        const location = { lat, lng, address: addressName };
        
        setSelected(location);
        onLocationSelect(location);
        // Opciono: centriraj mapu na klik
        flyToLocation(lat, lng);
      });
  };

  if (loading) return <div className="skeleton h-52 w-full rounded-xl" />;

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
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleSearch())}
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
    <div className="space-y-3">
      {/* Search Input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Pretraži ulicu (npr. Maršala Tita, Sarajevo)"
            className="input input-bordered input-sm w-full pr-8"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
          />
          {query && (
            <button 
              className="absolute right-2 top-1.5 text-base-content/30 hover:text-base-content"
              onClick={() => setQuery("")}
            >
              ×
            </button>
          )}
        </div>
        <button 
          type="button" 
          className="btn btn-sm btn-primary px-4" 
          onClick={handleSearch}
        >
          <SearchIcon className="size-3.5 mr-1" />
          Traži
        </button>
      </div>

      {/* Map Container */}
      <div className="h-[220px] w-full overflow-hidden rounded-xl border border-base-300 relative group">
        <Map
          ref={mapRef}
          mapboxAccessToken={MAPBOX_ACCESS_TOKEN}
          mapStyle={MAPBOX_STYLE}
          initialViewState={{
            longitude: DEFAULT_CENTER.lng,
            latitude: DEFAULT_CENTER.lat,
            zoom: 12,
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
        
        {/* Helper overlay */}
        <div className="absolute bottom-2 left-2 pointer-events-none">
           <span className="badge badge-sm bg-base-100/80 border-none text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">
             Klikni na mapu za tačnu poziciju
           </span>
        </div>
      </div>

      {/* Selected Address Display */}
      {selected && (
        <div className="bg-primary/5 p-2 rounded-lg border border-primary/10">
          <p className="text-xs font-medium text-primary flex items-center gap-1">
            📍 {selected.address}
          </p>
        </div>
      )}
    </div>
  );
}

export default LocationPicker;