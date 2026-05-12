import { useState, useMemo, useEffect } from "react";
import { useTasks } from "../hooks/useTasks";
import { useTaskSearch } from "../hooks/useTaskSearch";
import { PackageIcon, SparklesIcon, MapPinned } from "lucide-react";
import { Link } from "react-router";
import LoadingSpinner from "../components/LoadingSpinner";
import { SignInButton, useAuth } from "@clerk/clerk-react";
import TaskCard from "../components/TaskCard";
import SearchBar from "../components/SearchBar";
import HomeTasksMap from "../components/HomeTasksMap";

const EMPTY_FILTERS = {
  query: "",
  categoryId: "",
  sortBy: "newest",
  radiusKm: null,
  userLat: null,
  userLng: null,
  locStatus: "idle",
};

function initialFilters() {
  return { ...EMPTY_FILTERS, locStatus: "idle" };
}

function HomePage() {
  const { isSignedIn } = useAuth();
  const { data: tasks, isLoading, error } = useTasks();
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    if (!isSignedIn) {
      queueMicrotask(() => {
        setFilters((prev) => ({
          ...prev,
          radiusKm: null,
          userLat: null,
          userLng: null,
          locStatus: "idle",
        }));
      });
      return;
    }

    if (typeof navigator === "undefined") return;
    if (!navigator.geolocation) {
      queueMicrotask(() => {
        setFilters((prev) => ({ ...prev, locStatus: "error" }));
      });
      return;
    }

    queueMicrotask(() => {
      setFilters((prev) => ({ ...prev, locStatus: "loading" }));
    });

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFilters((prev) => ({
          ...prev,
          userLat: pos.coords.latitude,
          userLng: pos.coords.longitude,
          radiusKm: 30,
          locStatus: "ok",
        }));
      },
      () => {
        setFilters((prev) => ({
          ...prev,
          locStatus: "error",
          radiusKm: null,
          userLat: null,
          userLng: null,
        }));
      },
      { timeout: 12000, maximumAge: 120000 }
    );
  }, [isSignedIn]);

  const categories = useMemo(() => {
    if (!tasks) return [];
    return [...new Set(tasks.map((t) => t.category).filter(Boolean))].sort();
  }, [tasks]);

  const filteredTasks = useTaskSearch(tasks ?? [], filters);

  if (isLoading) return <LoadingSpinner />;
  if (error) {
    return (
      <div role="alert" className="alert alert-error">
        <span>Something went wrong. Please refresh the page.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. HERO SEKCIJA (SignIn) ostaje ista ili se uklanja ovisno o tvom dizajnu */}
      {!isSignedIn && (
        <div className="hero bg-base-200 rounded-box p-10">
          {/* ... tvoj postojeći hero sadržaj ... */}
        </div>
      )}

      {/* 2. SEARCH BAR - Sada je na vrhu, iznad svega */}
      <div className="w-full">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
          <PackageIcon className="size-5 text-primary" />
          Pretraži Taskove
        </h2>
        <SearchBar filters={filters} onChange={setFilters} categories={categories} />
      </div>

      {/* 3. GLAVNI KONTEJNER (30% Lista : 70% Mapa) */}
      <div className="grid grid-cols-1 lg:grid-cols-[30%_70%] gap-6 min-h-[600px]">
        
        {/* LIJEVA STRANA: Lista Taskova */}
        <div className="space-y-4">
          <div className="flex justify-between items-end px-1">
             <h2 className="font-bold text-lg">Rezultati</h2>
             {tasks.length > 0 && (
                <span className="text-xs text-base-content/40">
                  {filteredTasks.length} taskova
                </span>
             )}
          </div>
          
          {/* Scrollable lista taskova ako ih ima puno */}
          <div className="flex flex-col gap-4 max-h-[800px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredTasks.length === 0 ? (
              <div className="card bg-base-200 p-8 text-center border border-dashed border-base-300">
                <p className="text-sm text-base-content/50">Nema pronađenih taskova.</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))
            )}
          </div>
        </div>

        {/* DESNA STRANA: Mapa */}
        <div className="flex flex-col gap-2">
          <div className="rounded-box border border-base-300/60 bg-base-200/30 p-2 h-full min-h-[500px]">
             {/* Info o lokaciji unutar mape ili iznad nje */}
             <p className="text-[10px] uppercase tracking-wider text-base-content/40 mb-2 px-2">
                {filters.locStatus === "loading" ? "Učitavam lokaciju..." : "Interaktivna Mapa"}
             </p>
             
             <HomeTasksMap
                variant="hero"
                tasks={filteredTasks}
                userLat={filters.userLat}
                userLng={filters.userLng}
                // Osiguraj da HomeTasksMap prima className ili stil za 100% visine
                className="h-full w-full rounded-lg overflow-hidden"
              />
          </div>
        </div>

      </div>
    </div>
  );
}

export default HomePage;
