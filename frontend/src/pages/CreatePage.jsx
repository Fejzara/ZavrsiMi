import { useState, useMemo } from "react";
import { useCreateTask, useTasks } from "../hooks/useTasks";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeftIcon,
  SparklesIcon,
  TypeIcon,
  FileTextIcon,
  ClockIcon,
  TagIcon,
  BanknoteIcon,
  BarChart3Icon,
} from "lucide-react";
import LocationPicker from "../components/LocationPicker";
import { detectCategoryFromTitle } from "../lib/detectCategoryFromTitle";

const KATEGORIJE_PO_GRUPAMA = [
  {
    grupa: "🧹 Čišćenje i dom",
    stavke: [
      "Čišćenje kuće",
      "Čišćenje pri izlasku iz stana",
      "Dubinsko čišćenje",
      "Čišćenje prozora",
      "Peglanje odjeće",
      "Pranje auta",
    ],
  },
  {
    grupa: "📦 Selidba i dostava",
    stavke: [
      "Selidba",
      "Pakovanje i priprema za selidbu",
      "Dostava namještaja i teških predmeta",
      "Dostava paketa",
      "Kupovina namirnica",
    ],
  },
  {
    grupa: "🛠️ Montaža, majstor i instalacije",
    stavke: [
      "Montaža namještaja",
      "Kućni majstor",
      "Popravci u kući",
      "Bojanje zidova",
      "Vodoinstalater",
      "Električar",
      "Keramičar i pločice",
    ],
  },
  {
    grupa: "🌿 Vrt i okućnica",
    stavke: ["Košenje trave", "Uređenje vrta", "Sječa drva", "Orezivanje i sadnja"],
  },
  {
    grupa: "💻 Digitalno, marketing i posao",
    stavke: [
      "Pomoć s računarom",
      "Web dizajn",
      "Izrada aplikacije",
      "Marketing i društvene mreže",
      "Računovodstvo i administracija",
    ],
  },
  {
    grupa: "👤 Osobne usluge i obrazovanje",
    stavke: ["Čuvanje djece", "Šetanje pasa", "Instrukcije", "Njega i druženje sa starijim osobama"],
  },
  {
    grupa: "🏗️ Građevina i renovacija",
    stavke: ["Zidarski radovi", "Fasaderstvo", "Demontaža i odvoz materijala"],
  },
  {
    grupa: "🎉 Događaji i foto-video",
    stavke: ["DJ / Muzika", "Organizacija proslave", "Fotografiranje događaja", "Video montaža i uređivanje"],
  },
  {
    grupa: "📺 Montaža na zid i ostalo",
    stavke: ["Montaža TV i konzola na zidu", "Montaža polica, slika i ogledala", "Ostalo"],
  },
];

/** Prosjek budžeta po nazivu kategorije (iz postojećih zadataka na platformi) */
function useCategoryBudgetAverages(tasks) {
  return useMemo(() => {
    const byCat = new Map();
    for (const t of tasks ?? []) {
      if (!t?.category || t.budget == null || Number.isNaN(Number(t.budget))) continue;
      const list = byCat.get(t.category) ?? [];
      list.push(Number(t.budget));
      byCat.set(t.category, list);
    }
    /** @type {Record<string, { avg: number; count: number }>} */
    const out = {};
    for (const [cat, budgets] of byCat) {
      const sum = budgets.reduce((a, b) => a + b, 0);
      out[cat] = { avg: sum / budgets.length, count: budgets.length };
    }
    return out;
  }, [tasks]);
}

/** @param {number} n */
function formatBrojZadataka(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} zadatak`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} zadatka`;
  return `${n} zadataka`;
}

function CreatePage() {
  const navigate = useNavigate();
  const createTask = useCreateTask();
  const { data: tasks = [], isLoading: tasksLoading } = useTasks();
  const categoryAverages = useCategoryBudgetAverages(tasks);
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
  /** Nakon ručne promjene padajućeg izbora, naslov više ne prepisuje kategoriju */
  const [categoryManual, setCategoryManual] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
     console.log("dueDate vrijednost:", formData.dueDate);
  console.log("dueDate kao Date:", new Date(formData.dueDate));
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

  const catStats = formData.category ? categoryAverages[formData.category] : null;

  return (
    <div className="flex w-full justify-center pb-10 px-3 sm:px-4">
      <div className="w-full max-w-[38.4rem]">
        <Link to="/" className="btn btn-ghost btn-sm gap-1 mb-4">
          <ArrowLeftIcon className="size-4" /> Nazad
        </Link>

        <div className="card bg-base-300">
          <div className="card-body">
            <h1 className="card-title">
              <SparklesIcon className="size-5 text-primary" />
              Novi Zadatak
            </h1>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Naslov, rok, kategorija + prosjek (desno na širim ekranima) */}
              <div
                className={
                  formData.category
                    ? "flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-4"
                    : "flex flex-col gap-4"
                }
              >
                <div className="flex min-w-0 flex-1 flex-col gap-4">
                  {/* NASLOV */}
                  <label className="input input-bordered flex items-center gap-2 bg-base-200">
                    <TypeIcon className="size-4 text-base-content/50" />
                    <input
                      type="text"
                      placeholder="Naslov zadatka"
                      className="grow"
                      value={formData.title}
                      onChange={(e) => {
                        const title = e.target.value;
                        if (!title.trim()) setCategoryManual(false);
                        const detected = detectCategoryFromTitle(title);
                        setFormData((prev) => {
                          const next = { ...prev, title };
                          if (!categoryManual) {
                            if (!title.trim()) next.category = "";
                            else if (detected) next.category = detected;
                          }
                          return next;
                        });
                      }}
                      required
                    />
                  </label>

                  {/* ROK: datum + sati i minute */}
                  <label className="input input-bordered flex items-center gap-2 bg-base-200">
                    <ClockIcon className="size-4 text-base-content/50 shrink-0" />
                    <input
                      type="datetime-local"
                      className="grow min-w-0 bg-transparent"
                      step={60}
                      title="Odaberi datum, sate i minute"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                      required
                    />
                  </label>

                  {/* KATEGORIJA */}
                  <label className="input input-bordered flex items-center gap-2 bg-base-200">
                    <TagIcon className="size-4 text-base-content/50 shrink-0" />
                    <select
                      className="grow bg-transparent focus:outline-none min-w-0"
                      value={formData.category}
                      onChange={(e) => {
                        setCategoryManual(true);
                        setFormData({ ...formData, category: e.target.value });
                      }}
                      required
                    >
                      <option value="" disabled>
                        Odaberi kategoriju
                      </option>
                      {KATEGORIJE_PO_GRUPAMA.map((grupa) => (
                        <optgroup key={grupa.grupa} label={grupa.grupa}>
                          {grupa.stavke.map((kat) => (
                            <option key={kat} value={kat}>
                              {kat}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                </div>

                {formData.category && (
                  <aside className="w-full shrink-0 sm:max-w-[13.5rem] sm:min-w-[12rem]">
                    <div className="rounded-xl border border-primary/20 bg-base-200/90 p-3 shadow-sm">
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-1.5 text-primary">
                          <BarChart3Icon className="size-3.5 shrink-0" />
                          <h2 className="text-[10px] font-semibold uppercase tracking-wide text-base-content/70 leading-tight">
                            Prosjek kategorije
                          </h2>
                        </div>
                        <p className="text-xs font-medium text-base-content/90 leading-snug line-clamp-2">
                          {formData.category}
                        </p>

                        {tasksLoading ? (
                          <div className="flex items-center gap-1.5 text-[11px] text-base-content/55 py-0.5">
                            <span className="loading loading-spinner loading-xs" />
                            Učitavanje…
                          </div>
                        ) : catStats ? (
                          <>
                            <div className="flex flex-wrap items-baseline gap-1.5">
                              <BanknoteIcon className="size-4 shrink-0 text-warning opacity-90" />
                              <span className="text-xl font-bold tabular-nums leading-none">
                                {Math.round(catStats.avg)}
                              </span>
                              <span className="text-xs font-semibold text-base-content/60">KM</span>
                            </div>
                            <p className="text-[10px] leading-snug text-base-content/50">
                              Prosjek budžeta ({formatBrojZadataka(catStats.count)}).
                              <hr></hr>
                              <p className="text-[10px] leading-snug text-base-content/60 mt-1">
                            Prikaz je informativnog karaktera i nije potrebno da se strogo pridržavate ovog iznosa prilikom postavljanja svog budžeta.
                          </p>
                            </p>
                          </>
                        ) : (
                          <p className="text-[11px] leading-snug text-base-content/60">
                            Nema zadataka u ovoj kategoriji — prosjek nije dostupan.
                          </p>

                        )
                        }
                      </div>
                    </div>
                  </aside>
                )}
              </div>

            {/* LOKACIJA SA PRETRAGOM */}
            <div className="form-control w-full">
               <label className="label py-1">
                <span className="label-text-alt text-base-content/60">Lokacija izvršenja</span>
              </label>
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
              {formData.location && (
                <p className="text-[10px] mt-1 text-primary italic truncate">
                  📍 {formData.location}
                </p>
              )}
            </div>

            {/* BUDŽET */}
            <label className="input input-bordered flex items-center gap-2 bg-base-200">
              <span className="text-base-content/50 font-semibold text-sm">KM</span>
              <input
                type="number"
                placeholder="Budžet"
                className="grow"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                required
                min={0}
              />
            </label>

            {/* OPIS */}
            <div className="form-control">
              <div className="flex items-start gap-2 p-3 rounded-box bg-base-200 border border-base-300">
                <FileTextIcon className="size-4 text-base-content/50 mt-1" />
                <textarea
                  placeholder="Opis zadatka..."
                  className="grow bg-transparent resize-none focus:outline-none min-h-24"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary mt-2 w-full"
              disabled={createTask.isPending}
            >
              {createTask.isPending ? <span className="loading loading-spinner" /> : "Kreiraj zadatak"}
            </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreatePage;