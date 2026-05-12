import { Link } from "react-router";
import { MessageCircleIcon, MapPinIcon, ClockIcon, TagIcon, CheckCircleIcon, CircleDotIcon, BanknoteIcon } from "lucide-react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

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
  if (days > 0) return `prije ${days}d`;
  if (hours > 0) return `prije ${hours}h`;
  if (mins > 0) return `prije ${mins}min`;
  return "upravo";
}

const TaskCard = ({ task }) => {
  const isNew = new Date(task.createdAt) > oneWeekAgo;
  const statusConfig = STATUS_CONFIG[task.status] || STATUS_CONFIG.open;

  return (
    <Link
      to={`/task/${task.id}`}
      className="card bg-base-300 hover:bg-base-200 transition-all hover:shadow-lg border border-base-200 hover:border-primary/20 group"
    >
      {/* MAPA */}
     
      <div className="card-body p-4 gap-3">

        {/* HEADER — status + novo + kategorija */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`badge badge-sm ${statusConfig.className}`}>
            {statusConfig.label}
          </span>
          {isNew && (
            <span className="badge badge-secondary badge-sm">NOVO</span>
          )}
          {task.category && (
            <span className="badge badge-ghost badge-sm gap-1">
              <TagIcon className="size-3" />
              {task.category}
            </span>
          )}
        </div>

        {/* NASLOV */}
        <h2 className="font-semibold text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
          {task.title}
        </h2>

        {/* OPIS */}
        <p className="text-sm text-base-content/60 line-clamp-2 leading-relaxed">
          {task.description}
        </p>

        {/* LOKACIJA + DATUM */}
        <div className="flex flex-col gap-1">
          {task.location && (
            <div className="flex items-center gap-1.5 text-xs text-base-content/50">
              <MapPinIcon className="size-3.5 shrink-0 text-primary/60" />
              <span className="line-clamp-1">{task.location}</span>
            </div>
          )}
          {task.dueDate && (
            <div className="flex items-center gap-1.5 text-xs text-base-content/50">
              <ClockIcon className="size-3.5 shrink-0" />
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
        </div>

        <div className="divider my-0"></div>

        {/* FOOTER — budžet + poster + komentari + vrijeme */}
        <div className="flex items-center justify-between gap-2">

          {/* BUDŽET */}
          <div className="flex items-center gap-1 text-primary font-bold text-base">
            <BanknoteIcon className="size-4" />
            <span>{task.budget} KM</span>
          </div>

          <div className="flex items-center gap-3">
            {/* POSTER */}
            {task.poster && (
              <div className="flex items-center gap-1.5">
                <div className="avatar">
                  <div className="w-6 rounded-full ring-1 ring-base-content/20">
                    <img src={task.poster.imageUrl} alt={task.poster.ime} />
                  </div>
                </div>
                <span className="text-xs text-base-content/50 hidden sm:block">
                  {task.poster.ime}
                </span>
              </div>
            )}

            {/* KOMENTARI / PONUDE */}
            {task.comments && (
              <div className="flex items-center gap-1 text-base-content/40">
                <MessageCircleIcon className="size-3.5" />
                <span className="text-xs">{task.comments.length}</span>
              </div>
            )}

            {/* VRIJEME POSTAVLJANJA */}
            <span className="text-xs text-base-content/40">
              {timeAgo(task.createdAt)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TaskCard;