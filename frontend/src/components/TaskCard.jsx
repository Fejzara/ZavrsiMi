import { Link } from "react-router";
import { MessageCircleIcon, MapPinIcon, ClockIcon } from "lucide-react";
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

const TaskCard = ({ task }) => {
  const isNew = new Date(task.createdAt) > oneWeekAgo;

  return (
    <Link
      to={`/task/${task.id}`}
      className="card bg-base-300 hover:bg-base-200 transition-colors"
    >
      {/* MAPA */}
      {task.latitude && task.longitude && (
        <figure className="px-4 pt-4">
          <div className="rounded-xl overflow-hidden h-40 w-full pointer-events-none">
            <MapContainer
              center={[task.latitude, task.longitude]}
              zoom={14}
              style={{ height: "100%", width: "100%" }}
              zoomControl={false}
              dragging={false}
              scrollWheelZoom={false}
              attributionControl={false}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <Marker position={[task.latitude, task.longitude]} />
            </MapContainer>
          </div>
        </figure>
      )}

      <div className="card-body p-4">
        <h2 className="card-title text-base">
          {task.title}
          {isNew && <span className="badge badge-secondary badge-sm">NOVI</span>}
        </h2>

        {/* LOKACIJA */}
        {task.location && (
          <div className="flex items-center gap-1 text-xs text-base-content/60">
            <MapPinIcon className="size-3 shrink-0" />
            <span className="line-clamp-1">{task.location}</span>
          </div>
        )}

        {/* DATUM ZAVRŠETKA */}
        {task.dueDate && (
          <div className="flex items-center gap-1 text-xs text-base-content/60">
            <ClockIcon className="size-3 shrink-0" />
            <span>
              {new Date(task.dueDate).toLocaleDateString("bs-BA", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </span>
          </div>
        )}

        <p className="text-sm text-base-content/70 line-clamp-2">{task.description}</p>
        <div className="divider my-1"></div>
        <div className="flex items-center justify-between">
          {task.poster && (
            <div className="flex items-center gap-2">
              <div className="avatar">
                <div className="w-6 rounded-full ring-1 ring-primary">
                  <img src={task.poster.imageUrl} alt={task.poster.ime} />
                </div>
              </div>
              <span className="text-xs text-base-content/60">{task.poster.ime}</span>
            </div>
          )}
          {task.comments && (
            <div className="flex items-center gap-1 text-base-content/50">
              <MessageCircleIcon className="size-3" />
              <span className="text-xs">{task.comments.length}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default TaskCard;