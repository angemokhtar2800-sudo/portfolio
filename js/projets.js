// ============================================================
// Projets cachés sous les nénuphars
//
// Pour chaque <article class="project"> de l'étang, ce fichier
// crée un nénuphar (un bouton). Un clic fait émerger la fiche
// du projet depuis le nénuphar ; Échap, « Fermer » ou un clic
// sur l'eau la referme.
//
// Les textes des projets se modifient dans index.html, pas ici.
// ============================================================

// Places par défaut des nénuphars, en % de l'étang [gauche, haut].
// Une fiche peut imposer sa place avec data-x / data-y
// (et data-x-mobile / data-y-mobile sur téléphone).
// Ils entourent le dragon, sous le titre de la section.
const LILY_SLOTS = {
  wide: [[18, 50], [82, 48], [24, 84], [76, 86], [6, 70], [94, 68], [36, 34], [64, 34]],
  narrow: [[16, 36], [84, 36], [18, 88], [82, 90], [50, 96], [50, 30]]
};
const NARROW_WIDTH = 768;

function initLilyProjects(pondEl, pond) {
  const projects = [...pondEl.querySelectorAll(".project")];
  if (!projects.length) return;

  addLilyGradient();

  let openIndex = -1;
  const lilies = projects.map((project, i) => {
    const title = project.querySelector("h3");
    project.id ||= `projet-${i + 1}`;
    title.id ||= `${project.id}-titre`;
    title.tabIndex = -1;
    project.setAttribute("role", "region");
    project.setAttribute("aria-labelledby", title.id);

    const close = document.createElement("button");
    close.type = "button";
    close.className = "project__close";
    close.setAttribute("aria-label", "Fermer le projet");
    close.innerHTML = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg>';
    close.addEventListener("click", () => closeProject(true));
    project.prepend(close);

    const lily = document.createElement("button");
    lily.type = "button";
    lily.className = "lily";
    lily.setAttribute("aria-expanded", "false");
    lily.setAttribute("aria-controls", project.id);
    lily.style.setProperty("--i", i);
    lily.style.setProperty("--rot", `${(i * 137) % 360}deg`);
    lily.innerHTML = `${leafSvg()}<span class="lily__name">${title.textContent.trim()}</span>`;
    lily.addEventListener("click", (e) => {
      e.stopPropagation();
      openIndex === i ? closeProject(true) : openProject(i);
    });
    pondEl.insertBefore(lily, pondEl.querySelector(".project"));
    return lily;
  });

  function place() {
    const narrow = pondEl.clientWidth < NARROW_WIDTH;
    const slots = narrow ? LILY_SLOTS.narrow : LILY_SLOTS.wide;
    projects.forEach((project, i) => {
      const d = project.dataset;
      const slot = slots[i % slots.length];
      const x = (narrow ? d.xMobile : d.x) ?? slot[0];
      const y = (narrow ? d.yMobile : d.y) ?? slot[1];
      lilies[i].style.setProperty("--x", `${x}%`);
      lilies[i].style.setProperty("--y", `${y}%`);
    });
    if (openIndex >= 0) aim(openIndex);
  }

  // La fiche se place du côté opposé au nénuphar, et son cercle
  // d'apparition part du centre de la feuille
  function aim(i) {
    const project = projects[i], leaf = lilies[i].querySelector(".lily__leaf");
    const pondBox = pondEl.getBoundingClientRect();
    const leafBox = leaf.getBoundingClientRect();
    const cx = leafBox.left + leafBox.width / 2, cy = leafBox.top + leafBox.height / 2;
    project.dataset.side = cx - pondBox.left < pondBox.width / 2 ? "right" : "left";
    const box = project.getBoundingClientRect();
    const ox = cx - box.left, oy = cy - box.top;
    const r = Math.max(
      Math.hypot(ox, oy), Math.hypot(box.width - ox, oy),
      Math.hypot(ox, box.height - oy), Math.hypot(box.width - ox, box.height - oy)
    );
    project.style.setProperty("--ox", `${ox}px`);
    project.style.setProperty("--oy", `${oy}px`);
    project.style.setProperty("--r", `${Math.ceil(r) + 2}px`);
    return { x: cx - pondBox.left, y: cy - pondBox.top };
  }

  function openProject(i) {
    if (openIndex >= 0) closeProject(false);
    openIndex = i;
    const at = aim(i);
    pond.ripple(at.x, at.y, 2.2);
    pond.ripple(at.x, at.y, 1.2);
    lilies[i].setAttribute("aria-expanded", "true");
    const project = projects[i];
    project.classList.add("is-open");
    project.querySelector("h3").focus({ preventScroll: true });
    // Sur téléphone, la fiche peut être hors de l'écran : on la fait venir
    project.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });

    // Une fois le cercle ouvert, on retire la découpe (plus léger, et l'ombre réapparaît)
    const settle = () => { if (openIndex === i) project.classList.add("is-settled"); };
    if (reduceMotion) settle();
    else project.addEventListener("transitionend", function done(e) {
      if (e.target !== project || e.propertyName !== "clip-path") return;
      project.removeEventListener("transitionend", done);
      settle();
    });
  }

  function closeProject(returnFocus) {
    if (openIndex < 0) return;
    const i = openIndex;
    openIndex = -1;
    // On remet la découpe en place avant de la refermer vers le nénuphar
    aim(i);
    projects[i].classList.remove("is-settled");
    void projects[i].offsetWidth;
    projects[i].classList.remove("is-open");
    lilies[i].setAttribute("aria-expanded", "false");
    if (returnFocus) lilies[i].focus({ preventScroll: true });
  }

  pondEl.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeProject(true);
  });

  // Un clic sur l'eau (hors fiche et hors nénuphar) referme la fiche
  pondEl.addEventListener("click", (e) => {
    if (!e.target.closest(".project, .lily")) closeProject(false);
  });

  place();
  new ResizeObserver(place).observe(pondEl);

  // La brume : tant qu'elle couvre l'étang, les nénuphars restent cachés.
  // Un clic la dissipe, les koï fusionnent en dragon, puis les nénuphars apparaissent.
  const veil = pondEl.querySelector(".mist-veil");
  if (!veil || !pond.reveal) {
    pondEl.dataset.state = "open";
    return;
  }
  pondEl.dataset.state = "veiled";
  veil.addEventListener("click", () => {
    const hadFocus = document.activeElement === veil;
    pondEl.dataset.state = "merging";
    pond.reveal(() => {
      pondEl.dataset.state = "open";
      if (hadFocus || document.activeElement === document.body) lilies[0].focus({ preventScroll: true });
    });
  });
}

// Une feuille de nénuphar en SVG : disque échancré et nervures
function leafSvg() {
  const r = 46, notch = 0.22;
  const pt = (a, k = 1) => `${(Math.cos(a) * r * k).toFixed(1)} ${(Math.sin(a) * r * k).toFixed(1)}`;
  let veins = "";
  for (let i = 1; i < 9; i++) {
    const a = notch + (i / 9) * (Math.PI * 2 - notch * 2);
    veins += `M0 0L${pt(a, 0.88)}`;
  }
  return `<svg class="lily__leaf" viewBox="-50 -50 100 100" aria-hidden="true">
    <path d="M0 0L${pt(notch)}A${r} ${r} 0 1 1 ${pt(-notch)}Z" fill="url(#lily-gradient)"/>
    <path d="${veins}" stroke="rgba(180, 215, 140, 0.28)" stroke-width="0.8" fill="none"/>
    <path class="lily__rim" d="M${pt(notch)}A${r} ${r} 0 1 1 ${pt(-notch)}" stroke-width="1.2" fill="none"/>
  </svg>`;
}

// Le dégradé vert des feuilles, défini une seule fois dans la page
function addLilyGradient() {
  if (document.getElementById("lily-gradient")) return;
  const defs = document.createElement("div");
  defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <radialGradient id="lily-gradient" cx="35%" cy="35%" r="70%">
      <stop offset="0" stop-color="#6f9a52"/>
      <stop offset="0.55" stop-color="#3f6b3e"/>
      <stop offset="1" stop-color="#24452e"/>
    </radialGradient>
  </svg>`;
  document.body.prepend(defs.firstElementChild);
}
