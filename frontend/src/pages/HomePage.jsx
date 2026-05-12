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
    <div className="space-y-8">
      {!isSignedIn ? (
        <div className="hero bg-linear-to-br from-base-300 via-base-200 to-base-300 rounded-box overflow-hidden">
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
                Share Your <span className="text-primary">Tasks</span>
              </h1>
              <p className="py-4 text-base-content/60">
                Upload, discover, and connect with creators.
              </p>
              <SignInButton mode="modal">
                <button className="btn btn-primary">
                  <SparklesIcon className="size-4" />
                  Start Selling
                </button>
              </SignInButton>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-box border border-base-300/60 bg-base-200/30 p-3 sm:p-4">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-2">
            <MapPinned className="size-5 text-primary" />
            Mapa taskova
          </h2>
          <p className="text-sm text-base-content/50 mb-3">
            {filters.locStatus === "loading" && "Tražim tvoju lokaciju…"}
            {filters.locStatus === "ok" && filters.radiusKm != null && (
              <>
                Prikaz u radijusu <strong>{filters.radiusKm} km</strong> od tebe (i ispod u listi).
              </>
            )}
            {filters.locStatus === "error" && (
              <>
                Lokacija nije dostupna — prikazani su svi taskovi. Uključi lokaciju ili odaberi radijus u
                filterima.
              </>
            )}
            {filters.locStatus === "idle" && "Podesi filtere ispod."}
          </p>
          <HomeTasksMap
            variant="hero"
            tasks={filteredTasks}
            userLat={filters.userLat}
            userLng={filters.userLng}
          />
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
          <PackageIcon className="size-5 text-primary" />
          All Tasks
        </h2>

        <div className="mb-4">
          <SearchBar filters={filters} onChange={setFilters} categories={categories} />
        </div>

        {tasks.length > 0 && (
          <p className="text-sm text-base-content/40 mb-3">
            {filteredTasks.length} od {tasks.length} taskova
          </p>
        )}

        {tasks.length === 0 ? (
          <div className="card bg-base-300">
            <div className="card-body items-center text-center py-16">
              <PackageIcon className="size-16 text-base-content/20" />
              <h3 className="card-title text-base-content/50">No tasks yet</h3>
              <p className="text-base-content/40 text-sm">Be the first to share something!</p>
              <Link to="/create" className="btn btn-primary btn-sm mt-2">
                Create Task
              </Link>
            </div>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="card bg-base-300">
            <div className="card-body items-center text-center py-12">
              <PackageIcon className="size-12 text-base-content/20" />
              <h3 className="card-title text-base-content/50">Nema rezultata</h3>
              <p className="text-base-content/40 text-sm">
                Pokušaj drugačiji naziv, kategoriju ili povećaj radijus.
              </p>
              <button className="btn btn-ghost btn-sm mt-2" onClick={() => setFilters(EMPTY_FILTERS)}>
                Resetuj filtere
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
            {filteredTasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default HomePage;
