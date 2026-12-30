// src/hooks/useTaskSearch.js
// Hook koji prima sve taskove + filters objekat
// i vraća filtrirane + sortirane taskove.

import { useMemo } from "react";

// Haversine — udaljenost u km između dvije GPS točke
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function useTaskSearch(tasks = [], filters) {
  return useMemo(() => {
    let result = [...tasks];

    // 1. Tekst search po naslovu
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }

    // 2. Kategorija — task.category je string (npr. "Prevoz")
    if (filters.categoryId) {
      result = result.filter((t) => t.category === filters.categoryId);
    }

    // 3. Radijus filter
if (filters.radiusKm !== null && filters.userLat !== null && filters.userLng !== null) {
  result = result.filter((t) => {
    // Ako zadatak nema koordinate, ne možemo mjeriti udaljenost, pa ga uklanjamo iz rezultata za radijus
    if (t.latitude == null || t.longitude == null) return false;
    
    const distance = haversineKm(filters.userLat, filters.userLng, t.latitude, t.longitude);
    return distance <= filters.radiusKm;
  });
} 
// Ako je radiusKm === null (opcija "Svuda"), ne filtriramo ništa i vraćamo se na DEFAULT_VIEW

    // 4. Sortiranje
    result.sort((a, b) => {
      switch (filters.sortBy) {
        case "newest":
          return new Date(b.createdAt) - new Date(a.createdAt);
        case "oldest":
          return new Date(a.createdAt) - new Date(b.createdAt);
        case "price_asc":
          return (a.budget ?? 0) - (b.budget ?? 0);
        case "price_desc":
          return (b.budget ?? 0) - (a.budget ?? 0);
        default:
          return 0;
      }
    });

    return result;
  }, [tasks, filters]);
}
