import {
  ArrowLeftIcon,
  EditIcon,
  Trash2Icon,
  CalendarIcon,
  MapPinIcon,
  TagIcon,
  BanknoteIcon,
  ClockIcon,
  CheckCircle2Icon,
  UserIcon,
  StarIcon,
} from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import OffersSection from "../components/OffersSection";
import { useAuth } from "@clerk/clerk-react";
import { useTask, useDeleteTask } from "../hooks/useTasks";
import { useParams, Link, useNavigate } from "react-router";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const STATUS_CONFIG = {
  open: { label: "Otvoreno", className: "badge-success" },
  assigned: { label: "Dodijeljeno", className: "badge-warning" },
  completed: { label: "Završeno", className: "badge-neutral" },
  cancelled: { label: "Otkazano", className: "badge-error" },
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (days > 0) return `prije ${days} dana`;
  if (hours > 0) return `prije ${hours}h`;
  if (mins > 0) return `prije ${mins}min`;
  return "upravo";
}

function TaskPage() {
  const { id } = useParams();
  const { userId } = useAuth();
  const navigate = useNavigate();

  const { data: task, isLoading, error } = useTask(id);
  const deleteTask = useDeleteTask();

  const handleDelete = () => {
    if (confirm("Obrisati ovaj zadatak trajno?")) {
      deleteTask.mutate(id, { onSuccess: () => navigate("/") });
    }
  };

  if (isLoading) return <LoadingSpinner />;

  if (error || !task) {
    return (
      <div className="card bg-base-300 max-w-md mx-auto">
        <div className="card-body items-center text-center">
          <h2 className="card-title text-error">Zadatak nije pronađen</h2>
          <Link to="/" className="btn btn-primary btn-sm">
            Nazad na početnu
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = userId === task.posterId;
  const statusConfig = STATUS_CONFIG[task.status] || STATUS_CONFIG.open;
  const offerCount = task.offers?.length ?? 0;
  const lowestOffer = task.offers?.length
    ? Math.min(...task.offers.map((o) => o.price))
    : null;

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* TOP NAV */}
      <div className="flex items-center justify-between">
        <Link to="/" className="btn btn-ghost btn-sm gap-1">
          <ArrowLeftIcon className="size-4" /> Nazad
        </Link>
        {isOwner && (
          <div className="flex gap-2">
            <Link to={`/edit/${task.id}`} className="btn btn-ghost btn-sm gap-1">
              <EditIcon className="size-4" /> Uredi
            </Link>
            <button
              onClick={handleDelete}
              className="btn btn-error btn-sm gap-1"
              disabled={deleteTask.isPending}
            >
              {deleteTask.isPending ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Trash2Icon className="size-4" />
              )}
              Obriši
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">

        {/* LIJEVA KOLONA — glavne info */}
        <div className="lg:col-span-2 space-y-4">

          {/* NASLOV KARTICA */}
          <div className="card bg-base-300">
            <div className="card-body gap-3">

              {/* Status + kategorija */}
              <div className="flex flex-wrap gap-2">
                <span className={`badge ${statusConfig.className}`}>
                  {statusConfig.label}
                </span>
                {task.category && (
                  <span className="badge badge-ghost gap-1">
                    <TagIcon className="size-3" />
                    {task.category}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold leading-snug">{task.title}</h1>

              {/* Meta info */}
              <div className="flex flex-wrap gap-4 text-sm text-base-content/60">
                {task.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPinIcon className="size-4 text-primary/70" />
                    <span>{task.location}</span>
                  </div>
                )}
                {task.dueDate && (
                  <div className="flex items-center gap-1.5">
                    <CalendarIcon className="size-4" />
                    <span>
                      Rok:{" "}
                      {new Date(task.dueDate).toLocaleDateString("bs-BA", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <ClockIcon className="size-4" />
                  <span>Objavljeno {timeAgo(task.createdAt)}</span>
                </div>
              </div>

              <div className="divider my-1" />

              {/* Opis */}
              <div>
                <h2 className="font-semibold mb-2">Opis zadatka</h2>
                <p className="text-base-content/80 leading-relaxed whitespace-pre-line">
                  {task.description}
                </p>
              </div>
            </div>
          </div>

          {/* MAPA */}
          {task.latitude && task.longitude && (
            <div className="card bg-base-300">
              <div className="card-body p-4">
                <h2 className="font-semibold mb-2 flex items-center gap-2">
                  <MapPinIcon className="size-4 text-primary" />
                  Lokacija
                </h2>
                <div className="rounded-xl overflow-hidden h-56 w-full">
                  <MapContainer
                    center={[task.latitude, task.longitude]}
                    zoom={14}
                    style={{ height: "100%", width: "100%" }}
                    zoomControl={true}
                    scrollWheelZoom={false}
                    attributionControl={false}
                  >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={[task.latitude, task.longitude]} />
                  </MapContainer>
                </div>
                {task.location && (
                  <p className="text-sm text-base-content/60 mt-2">{task.location}</p>
                )}
              </div>
            </div>
          )}

          {/* PONUDE */}
          <div className="card bg-base-300">
            <div className="card-body">
              <OffersSection
                taskId={id}
                offers={task.offers}
                currentUserId={userId}
                posterId={task.posterId}
              />
            </div>
          </div>
        </div>

        {/* DESNA KOLONA — budžet + poster */}
        <div className="space-y-4">

          {/* BUDŽET KARTICA */}
          <div className="card bg-base-300 border border-primary/20">
            <div className="card-body gap-3">
              <h2 className="font-semibold text-sm text-base-content/60 uppercase tracking-wide">
                Budžet
              </h2>
              <div className="flex items-center gap-2 text-3xl font-bold text-primary">
                <BanknoteIcon className="size-7" />
                {task.budget} KM
              </div>

              {offerCount > 0 && (
                <div className="space-y-1 text-sm text-base-content/60">
                  <div className="flex justify-between">
                    <span>Broj ponuda:</span>
                    <span className="font-semibold text-base-content">{offerCount}</span>
                  </div>
                  {lowestOffer && (
                    <div className="flex justify-between">
                      <span>Najniža ponuda:</span>
                      <span className="font-semibold text-success">{lowestOffer} KM</span>
                    </div>
                  )}
                </div>
              )}

              {/* Dugme za ponudu — samo ako nije vlasnik i status je open */}
              {!isOwner && task.status === "open" && (
                <button
                  className="btn btn-primary w-full mt-2"
                  onClick={() =>
                    document.getElementById("offer-form")?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Pošalji ponudu
                </button>
              )}

              {task.status !== "open" && (
                <div className="flex items-center gap-2 text-sm text-base-content/50 mt-1">
                  <CheckCircle2Icon className="size-4" />
                  <span>Zadatak nije više dostupan</span>
                </div>
              )}
            </div>
          </div>

          {/* POSTER KARTICA */}
          {task.poster && (
            <div className="card bg-base-300">
              <div className="card-body gap-3">
                <h2 className="font-semibold text-sm text-base-content/60 uppercase tracking-wide">
                  Objavio
                </h2>
                <div className="flex items-center gap-3">
                  <div className="avatar">
                    <div className="w-14 rounded-full ring-2 ring-primary ring-offset-base-100 ring-offset-2">
                      <img
                        src={task.poster.imageUrl}
                        alt={`${task.poster.ime} ${task.poster.prezime}`}
                      />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold">
                      {task.poster.ime} {task.poster.prezime}
                    </p>
                    <p className="text-xs text-base-content/50">
                      Član od{" "}
                      {new Date(task.poster.createdAt).toLocaleDateString("bs-BA", {
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>

                {/* Ako poster ima reviews */}
                {task.poster.reviews?.length > 0 && (
                  <div className="flex items-center gap-1 text-sm">
                    <StarIcon className="size-4 text-yellow-400 fill-yellow-400" />
                    <span className="font-semibold">
                      {(
                        task.poster.reviews.reduce((acc, r) => acc + r.rating, 0) /
                        task.poster.reviews.length
                      ).toFixed(1)}
                    </span>
                    <span className="text-base-content/50">
                      ({task.poster.reviews.length} recenzija)
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ASSIGNED TO — ako postoji */}
          {task.assignedTo && (
            <div className="card bg-base-300 border border-warning/30">
              <div className="card-body gap-2">
                <h2 className="font-semibold text-sm text-base-content/60 uppercase tracking-wide flex items-center gap-1">
                  <CheckCircle2Icon className="size-4 text-warning" />
                  Dodijeljeno
                </h2>
                <div className="flex items-center gap-3">
                  {task.assignedWorker?.imageUrl && (
                    <div className="avatar">
                      <div className="w-10 rounded-full">
                        <img
                          src={task.assignedWorker.imageUrl}
                          alt={task.assignedWorker.ime}
                        />
                      </div>
                    </div>
                  )}
                  <p className="font-semibold text-sm">
                    {task.assignedWorker?.ime} {task.assignedWorker?.prezime}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskPage;