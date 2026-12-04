// ============================================================
// Démarrage : crée les trois étangs et branche les nénuphars
// ============================================================

document.getElementById("annee").textContent = new Date().getFullYear();

// Typographie française : un mot court (« Je », « à », « de », « un »…) ne reste
// jamais seul en fin de ligne, il descend avec le mot suivant. Même chose pour
// « : ; ! ? », qui restent collés au mot qui les précède.
(function keepShortWordsTogether() {
  const NBSP = " ";
  const shortWord = /(^|[\s («])([A-Za-zÀ-ÖØ-öø-ÿ'’]{1,3}) (?=\S)/g;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => node.parentElement.closest("script, style, canvas, svg, .ja")
      ? NodeFilter.FILTER_REJECT
      : NodeFilter.FILTER_ACCEPT
  });
  for (let node; (node = walker.nextNode()); ) {
    let text = node.nodeValue;
    if (!text.trim()) continue;
    // Deux passes : « à la Manu » contient deux mots courts qui se suivent
    text = text.replace(shortWord, `$1$2${NBSP}`).replace(shortWord, `$1$2${NBSP}`);
    text = text.replace(/ ([:;!?»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
    if (text !== node.nodeValue) node.nodeValue = text;
  }
})();

paintWaterTile(document.querySelectorAll("section.band:not(#projets):not(#lanternes)"));

// --- L'étang d'accueil, en plein écran ---
const hero = document.getElementById("etang");
const heroPond = new Pond(document.getElementById("pond-canvas"), {
  host: hero,
  interactive: true,
  ambient: true,
  streaks: 22,
  lanterns: 5,
  layout: (w, h) => {
    const narrow = w < 1000;
    const size = narrow ? Math.min(w * 0.62, h * 0.38) : Math.min(w * 0.32, h * 0.56);
    const cx = narrow ? w * 0.5 : w * 0.68, cy = narrow ? h * 0.28 : h * 0.47, R = size * 0.4;
    // Une feuille posée sur le cercle de nage : les koï passent dessous
    const onOrbit = (a, r, rot) => ({ x: (cx + Math.cos(a) * R * 1.05) / w, y: (cy + Math.sin(a) * R * 1.05) / h, r, rot });
    return {
      cx, cy, size, R,
      speed: size * 0.22,
      // Les lanternes de nuit restent loin du nom et des boutons
      lanternArea: narrow ? [0.06, 0.94, 0.16, 0.4] : [0.46, 0.93, 0.14, 0.88],
      pads: narrow
        ? [{ x: 0.93, y: 0.98, r: 0.14, rot: 4.1 }, onOrbit(2.6, 0.07, 1.9)]
        : [{ x: 0.04, y: 0.16, r: 0.11, rot: 0.6 }, { x: 0.97, y: 0.12, r: 0.09, rot: 2.4 },
           { x: 0.96, y: 0.76, r: 0.12, rot: 4.1 }, { x: 0.38, y: 1.03, r: 0.08, rot: 5.3 }, onOrbit(-0.75, 0.065, 1.9)]
    };
  }
});

// --- L'étang des projets : brume, puis les koï fusionnent en dragon gardien ---
const projectsEl = document.getElementById("etang-projets");
const projectsPond = new DragonPond(document.getElementById("projects-canvas"), {
  host: projectsEl,
  interactive: true,
  ambient: true,
  streaks: 16,
  lanterns: 3,
  layout: (w, h) => {
    const narrow = w < 768;
    const size = narrow ? Math.min(w * 0.5, h * 0.26) : Math.min(w * 0.26, h * 0.36);
    return {
      cx: w / 2,
      cy: h * (narrow ? 0.6 : 0.6),
      size,
      R: size * 0.4,
      speed: size * 0.2,
      // Sous le titre de la section
      lanternArea: [0.05, 0.95, 0.4, 0.95],
      // Rayon de la spirale du dragon
      coil: narrow ? Math.min(w * 0.36, h * 0.19) : Math.min(w * 0.19, h * 0.27),
      pads: []
    };
  }
});
initLilyProjects(projectsEl, projectsPond);

// --- Les lanternes flottantes : les messages des visiteurs ---
initLanterns(document.getElementById("lanternes"));

// --- Au contact, les deux koï se retrouvent en un yin-yang serré ---
const meetingPond = new Pond(document.getElementById("meeting-canvas"), {
  host: document.querySelector(".meeting"),
  interactive: true,
  ambient: false,
  streaks: 10,
  layout: (w, h) => {
    const size = Math.min(w, h) * 0.62;
    return { cx: w / 2, cy: h / 2, size, R: size * 0.36, speed: size * 0.2, pads: [] };
  }
});
