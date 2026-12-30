import { Link, useNavigate } from "react-router";
import { useMyTasks, useDeleteTask, useCompleteTask } from "../hooks/useTasks";
import LoadingSpinner from "../components/LoadingSpinner";
import { PlusIcon, ClipboardListIcon, EyeIcon, EditIcon, Trash2Icon, MapPinIcon, ClockIcon,ClipboardCheckIcon } from "lucide-react";

const ProfilePage = () => {
  const navigate = useNavigate();
 const { data: tasks = [], isLoading } = useMyTasks();
  const deleteTask = useDeleteTask();
  const completeTask=useCompleteTask();

  const handleDelete = (id) => {
    if (confirm("Obriši ovaj zadatak?")) deleteTask.mutate(id);
  };
  const handleComplete = (id) => {
  if (confirm("Završi ovaj zadatak?")) completeTask.mutate({ id });
};

  if (isLoading) return <LoadingSpinner />;
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Moji Zadaci</h1>
          <p className="text-base-content/60 text-sm">Upravljaj svojim zadacima</p>
        </div>
        <Link to="/create" className="btn btn-primary btn-sm gap-1 rounded-full">
          <PlusIcon className="size-4" /> Novi zadatak
        </Link>
      </div>

      {/* Stats */}
      <div className="stats bg-base-300 w-full">
        <div className="stat">
          <div className="stat-title">Ukupno zadataka</div>
          <div className="stat-value text-primary">{tasks?.length || 0}</div>
        </div>
      </div>

      {/* Tasks */}
      {tasks?.length === 0 ? (
        <div className="card bg-base-300">
          <div className="card-body items-center text-center py-16">
            <ClipboardListIcon className="size-16 text-base-content/20" />
            <h3 className="card-title text-base-content/50">Još nema zadataka</h3>
            <p className="text-base-content/40 text-sm">Kreiraj svoj prvi zadatak</p>
            <Link to="/create" className="btn btn-primary btn-sm mt-4 rounded-full">
              Kreiraj zadatak
            </Link>
          </div>
        </div>
      ) : (
        
        <div className="grid gap-4">
          {tasks.map((task) => (
            
            <div key={task.id} className="card bg-base-300">
              <div className="card-body p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h2 className="card-title text-base">{task.title}</h2>
                    <p className="text-sm text-base-content/60 line-clamp-1">{task.description}</p>
                    {task.location && (
                      <div className="flex items-center gap-1 text-xs text-base-content/50">
                        <MapPinIcon className="size-3" />
                        <span>{task.location}</span>
                      </div>
                    )}
                    {task.dueDate && (
                      <div className="flex items-center gap-1 text-xs text-base-content/50">
                        <ClockIcon className="size-3" />
                        <span>{new Date(task.dueDate).toLocaleDateString("bs-BA")}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="badge badge-primary badge-sm">{task.budget} KM</span>
                    {task.status==="open" && (
          <span className="badge badge-success badge-sm">
            Otvoreno
          </span>
        )}

        {task.status==="assigned" && (
          <span className="badge badge-warning badge-sm">
            Dodijeljeno
          </span>
        )}
        {task.status==="completed" && (
          <span className="badge badge-error badge-sm">
            Završeno
          </span>
        )}
                  </div>
                </div>
                {task.status!=="completed" && (
                <div className="card-actions justify-end mt-2">
                  <button
                    onClick={() => navigate(`/task/${task.id}`)}
                    className="btn btn-ghost btn-xs gap-1"
                  >
                    <EyeIcon className="size-3" /> Pogledaj
                  </button>
                  <button
                    onClick={() => navigate(`/edit/${task.id}`)}
                    className="btn btn-ghost btn-xs gap-1"
                  >
                    <EditIcon className="size-3" /> Uredi
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="btn btn-ghost btn-xs text-error gap-1"
                    disabled={deleteTask.isPending}
                  >
                    <Trash2Icon className="size-3" /> Obriši
                  </button>
                  {task.status==="assigned" && (
                    <button
                    onClick={() => handleComplete(task.id)}
                    className="btn btn-ghost btn-xs text-success gap-1"
                    disabled={completeTask.isPending}
                  >
                    <ClipboardCheckIcon className="size-3" /> Završi
                  </button>
                  )}
                </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProfilePage;