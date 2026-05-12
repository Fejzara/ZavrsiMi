// src/components/SearchBar.jsx
// Ubaci na HomePage iznad "All Tasks" sekcije.
// Props:
//   filters      — trenutni state filtera (iz HomePage)
//   onChange     — setter funkcija (setFilters iz HomePage)
//   categories   — lista stringova kategorija iz taskova

import { SearchIcon, MapPinIcon, ArrowUpDownIcon } from "lucide-react";

const SORT_OPTIONS = [
  { label: "Najnovije", value: "newest" },
  { label: "Najstarije", value: "oldest" },
  { label: "Cijena ↑", value: "price_asc" },
  { label: "Cijena ↓", value: "price_desc" },
];

const RADIUS_OPTIONS = [
  { label: "Svuda", value: null },
  { label: "10 km", value: 10 },
  { label: "30 km", value: 30 },
  { label: "50 km", value: 50 },
  { label: "100 km", value: 100 },
];

export default function SearchBar({ filters, onChange, categories }) {
  const handleRadius = (km) => {
    onChange((prev) => ({ ...prev, radiusKm: km }));

    // Traži lokaciju ako je odabran radijus a nemamo koordinate
    if (km !== null && filters.userLat === null) {
      navigator.geolocation?.getCurrentPosition(
        (pos) => {
          onChange((prev) => ({
            ...prev,
            userLat: pos.coords.latitude,
            userLng: pos.coords.longitude,
            locStatus: "ok",
          }));
        },
        () => {
          onChange((prev) => ({ ...prev, radiusKm: null, locStatus: "error" }));
        },
        { timeout: 8000 }
      );
      onChange((prev) => ({ ...prev, locStatus: "loading" }));
    }

    if (km === null) {
      onChange((prev) => ({ ...prev, locStatus: "idle" }));
    }
  };

  return (
    <div className="bg-base-200 rounded-box p-4 flex flex-col gap-3 border border-base-300">
      {/* Red 1: Search input + Kategorija */}
      <div className="flex flex-col sm:flex-row gap-2">
        {/* Search */}
        <label className="input input-bordered flex items-center gap-2 flex-1">
          <SearchIcon className="size-4 text-base-content/40 shrink-0" />
          <input
            type="text"
            placeholder="Pretraži taskove..."
            className="grow"
            value={filters.query}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, query: e.target.value }))
            }
          />
          {filters.query && (
            <button
              className="text-base-content/30 hover:text-base-content/60 transition-colors"
              onClick={() => onChange((prev) => ({ ...prev, query: "" }))}
            >
              ✕
            </button>
          )}
        </label>

        {/* Kategorija */}
        <select
          className="select select-bordered sm:w-48"
          value={filters.categoryId}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, categoryId: e.target.value }))
          }
        >
          <option value="">Sve kategorije</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Red 2: Sort + Radijus */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Sort label */}
        <div className="flex items-center gap-1 text-xs text-base-content/50 mr-1">
          <ArrowUpDownIcon className="size-3" />
          <span>Sortiraj:</span>
        </div>

        {/* Sort chips */}
        {SORT_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() =>
              onChange((prev) => ({ ...prev, sortBy: opt.value }))
            }
            className={`btn btn-xs rounded-full ${
              filters.sortBy === opt.value ? "btn-primary" : "btn-ghost"
            }`}
          >
            {opt.label}
          </button>
        ))}

        <div className="divider divider-horizontal mx-0 hidden sm:flex" />

        {/* Radijus label */}
        <div className="flex items-center gap-1 text-xs text-base-content/50 mr-1">
          <MapPinIcon className="size-3" />
          <span>Blizina:</span>
        </div>

        {/* Radijus chips */}
        {RADIUS_OPTIONS.map((opt) => (
          <button
            key={opt.value ?? "all"}
            onClick={() => handleRadius(opt.value)}
            className={`btn btn-xs rounded-full ${
              filters.radiusKm === opt.value ? "btn-success" : "btn-ghost"
            }`}
          >
            {opt.label}
          </button>
        ))}

        {/* Lokacija status */}
        {filters.locStatus === "loading" && (
          <span className="loading loading-spinner loading-xs text-primary" />
        )}
        {filters.locStatus === "error" && (
          <span className="text-xs text-error">⚠ Lokacija nije dostupna</span>
        )}
        {filters.locStatus === "ok" && filters.radiusKm && (
          <span className="text-xs text-success">✓ Lokacija pronađena</span>
        )}
      </div>
    </div>
  );
}
