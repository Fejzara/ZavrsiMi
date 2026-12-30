import { useState, useMemo, useEffect } from "react";
import { useTasks } from "../hooks/useTasks";
import { useTaskSearch } from "../hooks/useTaskSearch";
import { PackageIcon, SparklesIcon } from "lucide-react";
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
    <div className="space-y-4"> {/* Smanjen razmak za kompaktniji izgled */}
      
      {/* 1. HERO SEKCIJA (Gosti) */}
      {!isSignedIn && (
        <div className="hero bg-linear-to-br from-base-300 via-base-200 to-base-300 rounded-box overflow-hidden mb-4">
          <div className="hero-content flex-col lg:flex-row-reverse gap-10 py-10">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-110" />
              <img
                src="/image.jpg"
                alt="Creator"
                className="relative h-64 lg:h-72 rounded-2xl shadow-2xl"
              />
            </div>
            <div className="text-center lg:text-left">
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight">
                Podjeli svoj <span className="text-primary">Zadatak</span>
              </h1>
              <p className="py-4 text-base-content/60">
                Objavi, pronađi i riješi zadatke u svojoj zajednici te budi plaćen za to.
              </p>
              <SignInButton mode="modal">
                <button className="btn btn-primary">
                  <SparklesIcon className="size-4" />
                 Počni danas!
                </button>
              </SignInButton>
            </div>
          </div>
        </div>
      )}

      {/* 2. SEARCH BAR - Direktno iznad sadržaja bez naslova */}
      <div className="w-full -mt-8">
        <SearchBar filters={filters} onChange={setFilters} categories={categories} />
      </div>

      {/* 3. GLAVNI KONTEJNER - Podignuto gore */}
      <div className={`grid grid-cols-1 ${isSignedIn ? 'lg:grid-cols-[32%_68%]' : 'lg:grid-cols-1'} gap-6`}>
        
        {/* LIJEVA STRANA: Lista Taskova */}
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center px-1">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <PackageIcon className="size-5 text-primary" />
              Rezultati
            </h2>
            {tasks.length > 0 && (
              <span className="text-xs text-base-content/40">
                {filteredTasks.length} pronađeno
              </span>
            )}
          </div>
          
          <div className={`flex flex-col gap-4 ${isSignedIn ? 'max-h-[750px] overflow-y-auto pr-2 custom-scrollbar' : ''}`}>
            {filteredTasks.length === 0 ? (
              <div className="card bg-base-200 p-8 text-center border border-dashed border-base-300">
                <p className="text-sm text-base-content/50">Nema pronađenih taskova.</p>
              </div>
            ) : (
              <div className={!isSignedIn ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4" : "flex flex-col gap-4"}>
                {filteredTasks.map((task) => (
                  !isSignedIn ? (
                    <SignInButton key={task.id} mode="modal">
                      <div className="cursor-pointer transition-transform active:scale-95 group">
                        <div className="pointer-events-none">
                          <TaskCard task={task} />
                        </div>
                      </div>
                    </SignInButton>
                  ) : (
                    <TaskCard key={task.id} task={task} />
                  )
                ))}
              </div>
            )}
          </div>
        </div>

        {/* DESNA STRANA: Mapa */}
        {isSignedIn && (
          <div className="flex flex-col h-full min-h-[500px]">
             {/* Mali indikator statusa lokacije umjesto velikog praznog prostora */}
             <div className="flex justify-between items-center mb-2 px-2">
                <span className="text-[10px] uppercase tracking-widest text-base-content/40">
                  Interaktivna Mapa
                </span>
                {filters.locStatus === "loading" && (
                  <span className="loading loading-ring loading-xs text-primary"></span>
                )}
             </div>
              
              <div className="rounded-box border border-base-300 overflow-hidden h-[750px] sticky top-4">
                <HomeTasksMap
                  variant="hero"
                  tasks={filteredTasks}
                  userLat={filters.userLat}
                  userLng={filters.userLng}
                />
              </div>
          </div>
        )}
      </div>

      {/* 4. PRAZAN SISTEM */}
      {tasks.length === 0 && (
        <div className="card bg-base-300 py-16 items-center text-center">
          <PackageIcon className="size-16 text-base-content/20" />
          <h3 className="card-title text-base-content/50">No tasks yet</h3>
          <Link to="/create" className="btn btn-primary btn-sm mt-2">
            Create Task
          </Link>
        </div>
      )}
    </div>
  );
}

export default HomePage;