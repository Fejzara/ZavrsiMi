import { useState } from "react";
import { useCreateTask } from "../hooks/useTasks";
import {Link, useNavigate} from "react-router";
import { ArrowLeftIcon, SparklesIcon, TypeIcon, ImageIcon, FileTextIcon, ClockIcon } from "lucide-react";
import { supabase } from "../lib/supabase";
import LocationPicker from "../components/LocationPicker";
function CreatePage() {
  const navigate = useNavigate();
  const createTask = useCreateTask();
  const [formData, setFormData] = useState({
  title: "",
  description: "",
  imageUrl: "",
  dueDate: "",
  category: "",
  location: "",
  latitude: null,
  longitude: null,
  budget: "",
});
const uploadImage = async (file) => {
  const fileName = `${Date.now()}-${file.name}`;
  
  const { error } = await supabase.storage
    .from("images")
    .upload(fileName, file);

  if (error) throw new Error(error.message);

  const { data } = supabase.storage
    .from("images")
    .getPublicUrl(fileName);

  return data.publicUrl;
};
const handleSubmit = (e) => {
  e.preventDefault();
  createTask.mutate({
    ...formData,
    budget: Number(formData.budget),
    dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
  }, {
    onSuccess: () => navigate("/"),
  });
};

   return (
    <div className="max-w-lg mx-auto">
      <Link to="/" className="btn btn-ghost btn-sm gap-1 mb-4">
        <ArrowLeftIcon className="size-4" /> Back
      </Link>

      <div className="card bg-base-300">
        <div className="card-body">
          <h1 className="card-title">
            <SparklesIcon className="size-5 text-primary" />
            New Task
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {/* TITLE INPUT */}
            <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <TypeIcon className="size-4 text-base-content/50" />
              <input
                type="text"
                placeholder="Task title"
                className="grow"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </label>
            {/* DATUM POČETKA I ZAVRŠETKA */}
              <label className="input input-bordered flex items-center gap-2 bg-base-200 flex-1">
                <ClockIcon className="size-4 text-base-content/50" />
                <input
                  type="date"
                  placeholder="Datum završetka"
                  className="grow"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </label>
              {/* CATEGORY INPUT */}
              <label className="input input-bordered flex items-center gap-2 bg-base-200">
                <input
                  type="text"
                  placeholder="Kategorija (npr. Popravka, Dostava...)"
                  className="grow"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                />
              </label>

              {/* LOCATION INPUT */}
              <LocationPicker
              onLocationSelect={(location) => {
                setFormData({
                  ...formData,
                  location: location.address,
                  latitude: location.lat,
                  longitude: location.lng,
                });
              }}
            />
              <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <input
                type="number"
                placeholder="Budžet (KM)"
                className="grow"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                required
              />
            </label>
             {/* IMG PREVIEW */}
            {formData.imageUrl && (
              <div className="rounded-box overflow-hidden">
                <img
                  src={formData.imageUrl}
                  alt="Preview"
                  className="w-full h-40 object-cover"
                  onError={(e) => (e.target.style.display = "none")}
                />
              </div>
            )}
                 <div className="form-control">
              <div className="flex items-start gap-2 p-3 rounded-box bg-base-200 border border-base-300">
                <FileTextIcon className="size-4 text-base-content/50 mt-1" />
                <textarea
                  placeholder="Description"
                  className="grow bg-transparent resize-none focus:outline-none min-h-24"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
            </div>

              {createTask.isError && (
              <div role="alert" className="alert alert-error alert-sm">
                <span>Failed to create. Try again.</span>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={createTask.isPending}
            >
              {createTask.isPending ? (
                <span className="loading loading-spinner" />
              ) : (
                "Create Task"
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
);
  
}

export default CreatePage