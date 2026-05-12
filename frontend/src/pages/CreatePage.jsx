import { useState } from "react";
import { useCreateTask } from "../hooks/useTasks";
import { Link, useNavigate } from "react-router";
import { ArrowLeftIcon, SparklesIcon, TypeIcon, FileTextIcon, ClockIcon, TagIcon, ChevronDownIcon } from "lucide-react";
import { supabase } from "../lib/supabase";
import LocationPicker from "../components/LocationPicker";

const KATEGORIJE_PO_GRUPAMA = [
  {
    grupa: "🏠 Kućni poslovi",
    stavke: [
      "Čišćenje kuće",
      "Čišćenje prozora",
      "Čišćenje tepiha",
      "Čišćenje žljebova",
      "Čišćenje garaže",
      "Pranje auta",
      "Peglanje odjeće",
      "Pranje rublja",
    ],
  },
  {
    grupa: "🔨 Popravci & Montaža",
    stavke: [
      "Montaža namještaja",
      "Popravci u kući",
      "Bojanje zidova",
      "Bojanje fasade",
      "Postavljanje pločica",
      "Popravak krova",
      "Ugradnja vrata/prozora",
      "Vodoinstalater",
      "Električar",
      "Klima uređaji",
    ],
  },
  {
    grupa: "🌿 Vrt & Vanjski prostor",
    stavke: [
      "Košenje trave",
      "Uređenje vrta",
      "Sadnja bilja",
      "Čišćenje snijega",
      "Sječa drva",
      "Čišćenje bazena",
      "Ugradnja ograde",
      "Popločavanje",
    ],
  },
  {
    grupa: "🚚 Dostava & Transport",
    stavke: [
      "Dostava paketa",
      "Prevoz stvari / Selidba",
      "Kupovina namirnica",
      "Dostava hrane",
      "Prevoz osoba",
    ],
  },
  {
    grupa: "💻 IT & Digitalne usluge",
    stavke: [
      "Pomoć s računarom",
      "Unos podataka",
      "Web dizajn",
      "Izrada aplikacije",
      "Popravak telefona/laptopa",
      "Podešavanje mreže",
      "Grafički dizajn",
      "Uređivanje videa/fotografija",
    ],
  },
  {
    grupa: "👶 Lični poslovi",
    stavke: [
      "Čuvanje djece",
      "Čuvanje kućnih ljubimaca",
      "Šetanje pasa",
      "Njega starijih osoba",
      "Podučavanje / Instrukcije",
      "Osobni asistent",
    ],
  },
  {
    grupa: "📸 Kreativne usluge",
    stavke: [
      "Fotografija",
      "Videosnimanje",
      "Dizajn logotipa",
      "Pisanje tekstova",
      "Prevođenje",
    ],
  },
  {
    grupa: "🏗️ Građevinarstvo",
    stavke: [
      "Zidarski radovi",
      "Armirački radovi",
      "Stolarski radovi",
      "Parketarstvo",
      "Fasaderstvo",
      "Krovopokrivački radovi",
    ],
  },
  {
    grupa: "🎉 Događaji",
    stavke: [
      "Organizacija proslave",
      "Catering / Dostava hrane za events",
      "DJ / Muzika",
      "Dekoracija prostora",
      "Čišćenje nakon eventi",
    ],
  },
  {
    grupa: "🔧 Ostalo",
    stavke: ["Ostalo"],
  },
];

// Flat lista za kompatibilnost (sve stavke)
const SVE_KATEGORIJE = KATEGORIJE_PO_GRUPAMA.flatMap((g) => g.stavke);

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
    const { error } = await supabase.storage.from("images").upload(fileName, file);
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from("images").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createTask.mutate(
      {
        ...formData,
        budget: Number(formData.budget),
        dueDate: formData.dueDate ? new Date(formData.dueDate) : null,
      },
      {
        onSuccess: () => navigate("/"),
      }
    );
  };

  return (
    <div className="max-w-lg mx-auto">
      <Link to="/" className="btn btn-ghost btn-sm gap-1 mb-4">
        <ArrowLeftIcon className="size-4" /> Nazad
      </Link>

      <div className="card bg-base-300">
        <div className="card-body">
          <h1 className="card-title">
            <SparklesIcon className="size-5 text-primary" />
            Novi Zadatak
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">

            {/* NASLOV */}
            <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <TypeIcon className="size-4 text-base-content/50" />
              <input
                type="text"
                placeholder="Naslov zadatka"
                className="grow"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </label>

            {/* DATUM */}
            <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <ClockIcon className="size-4 text-base-content/50" />
              <input
                type="date"
                className="grow"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </label>

            {/* KATEGORIJA - grupirana */}
            <label className="flex items-center gap-2 bg-base-200 input input-bordered">
              <TagIcon className="size-4 text-base-content/50 shrink-0" />
              <select
                className="grow bg-transparent focus:outline-none"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="" disabled>Odaberi kategoriju</option>
                {KATEGORIJE_PO_GRUPAMA.map((grupa) => (
                  <optgroup key={grupa.grupa} label={grupa.grupa}>
                    {grupa.stavke.map((kat) => (
                      <option key={kat} value={kat}>{kat}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>

            {/* LOKACIJA */}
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

            {/* BUDŽET */}
            <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <span className="text-base-content/50 font-semibold text-sm">KM</span>
              <input
                type="number"
                placeholder="Budžet"
                className="grow"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                required
                min={0}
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

            {/* OPIS */}
            <div className="form-control">
              <div className="flex items-start gap-2 p-3 rounded-box bg-base-200 border border-base-300">
                <FileTextIcon className="size-4 text-base-content/50 mt-1" />
                <textarea
                  placeholder="Opis zadatka — što više detalja, bolje ponude ćeš dobiti"
                  className="grow bg-transparent resize-none focus:outline-none min-h-24"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
            </div>

            {createTask.isError && (
              <div role="alert" className="alert alert-error alert-sm">
                <span>Greška pri kreiranju. Pokušaj ponovo.</span>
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
                "Kreiraj zadatak"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreatePage;