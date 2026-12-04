// ============================================================
// Jour et nuit à l'heure de la France
//
// Le soleil au-dessus de Chartres décide : quand il passe 6° sous
// l'horizon (la nuit tombe vraiment), <html data-time="night"> est posé
// et le site s'assombrit, les lanternes s'allument, les lucioles sortent.
// Le calcul se fait en temps absolu : il donne la nuit française, où que
// soit le visiteur.
//
// Pour tester : ajoutez ?moment=nuit ou ?moment=jour à l'adresse.
// Le bouton lune / soleil du menu force l'un ou l'autre.
// ============================================================

const CHARTRES = { lat: 48.4469, lon: 1.4892 };
const NIGHT_SUN_ALTITUDE = -6; // crépuscule civil
const MOMENT_KEY = "portfolio-moment";

// Lever et coucher du soleil (formules de l'algorithme SunCalc)
function sunTimes(date, lat, lon, altitude) {
  const rad = Math.PI / 180, dayMs = 86400000, J1970 = 2440588, J2000 = 2451545;
  const d = date.valueOf() / dayMs - 0.5 + J1970 - J2000;
  const lw = rad * -lon, phi = rad * lat;
  const n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
  const ds = 0.0009 + lw / (2 * Math.PI) + n;
  const M = rad * (357.5291 + 0.98560028 * ds);
  const C = rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
  const L = M + C + rad * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(L) * Math.sin(rad * 23.4397));
  const noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const cosW = (Math.sin(rad * altitude) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  const w = Math.acos(Math.max(-1, Math.min(1, cosW)));
  const a = 0.0009 + (w + lw) / (2 * Math.PI) + n;
  const set = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const rise = noon - (set - noon);
  const toDate = (j) => new Date((j + 0.5 - J1970) * dayMs);
  return { rise: toDate(rise), set: toDate(set) };
}

function isNightInFrance(now = new Date()) {
  const { rise, set } = sunTimes(now, CHARTRES.lat, CHARTRES.lon, NIGHT_SUN_ALTITUDE);
  return now < rise || now > set;
}

// Choix forcé : d'abord l'adresse (?moment=), puis le bouton (mémorisé si possible)
let chosenMoment = new URLSearchParams(location.search).get("moment");
if (chosenMoment !== "jour" && chosenMoment !== "nuit") {
  try { chosenMoment = localStorage.getItem(MOMENT_KEY); } catch { chosenMoment = null; }
}

function applyMoment() {
  const night = chosenMoment ? chosenMoment === "nuit" : isNightInFrance();
  const root = document.documentElement, next = night ? "night" : "day";
  if (root.dataset.time !== next) {
    root.dataset.time = next;
    window.dispatchEvent(new Event("timechange"));
  }
  const toggle = document.querySelector(".time-toggle");
  if (toggle) {
    const label = night ? "Revenir au jour" : "Passer à la nuit";
    toggle.setAttribute("aria-pressed", String(night));
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
  }
}

// Le bouton bascule ; revenir au moment réel efface le choix
document.querySelector(".time-toggle")?.addEventListener("click", () => {
  const want = document.documentElement.dataset.time === "night" ? "jour" : "nuit";
  const real = isNightInFrance() ? "nuit" : "jour";
  chosenMoment = want === real ? null : want;
  try {
    if (chosenMoment) localStorage.setItem(MOMENT_KEY, chosenMoment);
    else localStorage.removeItem(MOMENT_KEY);
  } catch { /* stockage indisponible : le choix vaut pour cette visite */ }
  applyMoment();
});

applyMoment();
setInterval(applyMoment, 60000);
