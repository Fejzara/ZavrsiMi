/**
 * Normalizacija za podudaranje naslova s ključnim riječima (latinica, mala slova).
 * @param {string} s
 */
export function normalizeForMatch(s) {
  if (!s || typeof s !== "string") return "";
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Ključne riječi po kategoriji (više pogodaka = jači skor; prva kategorija s max skorom).
 * Redoslijed pravila bitan kod istog skora — specifičnije stavke ranije.
 */
const RULES = [
  { category: "Montaža TV i konzola na zidu", kw: ["tv na zid", "televizor na zid", "wall mount", "montaza tv", "montaža tv", "vesanje tv"] },
  { category: "Montaža polica, slika i ogledala", kw: ["polica na zid", "slika na zid", "ogledalo montaza", "montaza police", "vjesalica", "galerija zid"] },
  { category: "Čišćenje pri izlasku iz stana", kw: ["end of lease", "predaja stana", "izlazak iz stana", "ispisa iz stana", "generalno ciscenje stana pri", "ciscenje pri iseljenju"] },
  { category: "Dubinsko čišćenje", kw: ["dubinsko ciscenje", "dubinsko čišćenje", "tepih", "ciscenje tepiha", "čišćenje tepiha", "stubište dubinsko"] },
  { category: "Čišćenje prozora", kw: ["prozor", "prozora", "stakla", "fenster"] },
  { category: "Pranje auta", kw: ["pranje auta", "autopraonica", "auto pranje", "perilica auta", "pranje vozila"] },
  { category: "Peglanje odjeće", kw: ["peglanje", "pegla", "odjeca", "odjeća", "kosulj", "košulj"] },
  { category: "Pakovanje i priprema za selidbu", kw: ["pakovanje za selidbu", "pakiranje stvari", "bubble wrap", "karton za selidbu", "wrapping", "priprema za selidbu"] },
  { category: "Dostava namještaja i teških predmeta", kw: ["dostava kauca", "dostava kauča", "donijeti kauč", "prijevoz namjestaja", "prijevoz namještaja", "teski predmet", "teški predmet", "fridge delivery", "hladnjak dostava"] },
  { category: "Keramičar i pločice", kw: ["keramicar", "keramičar", "plocice", "pločice", "fugiranje", "fuge", "keramika"] },
  { category: "Vodoinstalater", kw: ["vodoinstalater", "vodoinstalacija", "cijev", "cijevi", "curi voda", "wc", "toalet", "kupaonic", "slavina", "odgušenje", "odgusenje"] },
  { category: "Električar", kw: ["elektricar", "električar", "struja", "priza", "uticnic", "utičnic", "osigurac", "osigurač", "buzzer", "led traka"] },
  { category: "Montaža namještaja", kw: ["montaza namjestaja", "montaža namještaja", "flatpack", "ikea", "ormar", "krevet sastav", "raspakivanje namjestaja"] },
  { category: "Kućni majstor", kw: ["kucni majstor", "kućni majstor", "handyman", "male popravke", "busenje zida", "bušenje zida", "zvijeriga", "polica busenje"] },
  { category: "Bojanje zidova", kw: ["bojanje", "farbanje", "krecenje", "krečenje", "zidovi", "krecenje stana"] },
  { category: "Popravci u kući", kw: ["popravak", "popravci", "kvar", "remont", "popraviti", "popravka u kuci"] },
  { category: "Čišćenje kuće", kw: ["ciscenje kuce", "čišćenje kuće", "cistenje stana", "usisavanje", "usisivac", "usisivač", "generalno ciscenje", "ciscenje stana"] },
  { category: "Orezivanje i sadnja", kw: ["orezivanje", "rezidba", "sadnja", "saditi cvijece", "saditi cvijeće"] },
  { category: "Košenje trave", kw: ["kosenje", "košenje", "trava", "travnjak", "kosilica", "trimer"] },
  { category: "Uređenje vrta", kw: ["landscaping", "vrt", "bashta", "bašta", "sadnj", "cvijece", "cvijeće", "gredic", "korov", "mulc", "mulč"] },
  { category: "Sječa drva", kw: ["sjeca", "sječa", "drva", "cjepanje", "cep drva", "ogrijev", "pilom"] },
  { category: "Selidba", kw: ["selidba", "selim se", "preseljenje", "kombi selidba", "stvari prenijet", "moving", "removalist"] },
  { category: "Dostava paketa", kw: ["dostava paketa", "kurir", "paket", "pick up", "preuzimanje paketa", "courier"] },
  { category: "Kupovina namirnica", kw: ["namirnice", "pijaca", "pazar", "shopping", "kupovina iz", "errand", "nabavka iz"] },
  { category: "Izrada aplikacije", kw: ["aplikacij", "aplikacija", "mobilna app", "programer", "flutter", "react", "api"] },
  { category: "Web dizajn", kw: ["web dizajn", "sajt", "website", "wordpress", "landing", "figma"] },
  { category: "Marketing i društvene mreže", kw: ["marketing", "instagram", "facebook oglas", "društvene mreže", "seo", "google ads", "brending"] },
  { category: "Računovodstvo i administracija", kw: ["racunovodstvo", "računovodstvo", "knjigovodstvo", "pdv", "fakture", "administracija", "porezna"] },
  { category: "Pomoć s računarom", kw: ["racunar", "računar", "kompjuter", "laptop", "windows", "instalacija", "virus", "spor računar", "it support"] },
  { category: "Čuvanje djece", kw: ["cuvanje djece", "čuvanje djece", "babysit", "baby sit", "djecu cuv", "djecu čuv", "nanny"] },
  { category: "Šetanje pasa", kw: ["setanje pasa", "šetanje pasa", "setac pasa", "šetač pasa", "setanje psa", "dog walker"] },
  { category: "Instrukcije", kw: ["instrukcije", "poduka", "casovi", "časovi", "matematika", "fizika", "priprema ispita", "tutor"] },
  { category: "Njega i druženje sa starijim osobama", kw: ["starija osoba", "njega starijih", "bakom", "djedom", "senior", "druženje sa starijim", "pomoc starijoj osobi"] },
  { category: "Zidarski radovi", kw: ["zidar", "zidarski", "beton", "malter", "zidanje"] },
  { category: "Fasaderstvo", kw: ["fasada", "fasader", "termoizolacija fasade", "demit"] },
  { category: "Demontaža i odvoz materijala", kw: ["demontaza", "demontaža", "odvoz suta", "odvoz šuta", "rusenje", "rušenje", "odvoz građevinskog"] },
  { category: "DJ / Muzika", kw: ["muzika za zur", "muzika zur", "žurka", "zurka", "party", "ozvucenje", "ozvučenje", "dj za", "dj na"] },
  { category: "Organizacija proslave", kw: ["proslav", "rodjendan", "rođendan", "vjenčanj", "svadba", "godisnjic", "godišnjic", "organizacija događaj", "event organizacija"] },
  { category: "Fotografiranje događaja", kw: ["fotograf vjenčanje", "fotograf događaj", "fotografiranje", "fotkanje", "wedding photo"] },
  { category: "Video montaža i uređivanje", kw: ["video montaza", "video montaža", "editing", "premiere", "youtube video", "video cut"] },
];

/**
 * @param {string} title
 * @returns {string} Jedna od vrijednosti kategorija iz forme ili "" ako nema dovoljno signala
 */
export function detectCategoryFromTitle(title) {
  const n = normalizeForMatch(title);
  if (n.length < 2) return "";

  let bestCat = "";
  let bestScore = 0;

  for (const { category, kw } of RULES) {
    if (!kw.length) continue;
    let score = 0;
    for (const phrase of kw) {
      const p = normalizeForMatch(phrase);
      if (p.length && n.includes(p)) score += p.length >= 8 ? 3 : p.length >= 4 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCat = category;
    }
  }

  return bestCat;
}
