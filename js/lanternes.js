// ============================================================
// Lanternes flottantes (灯籠, tōrō nagashi)
//
// Au Japon, on dépose sur l'eau des lanternes de papier qui portent
// un message. Ici, chaque avis laissé dans le formulaire devient une
// lanterne qui dérive sur l'étang ; un clic dessus ouvre le message.
// Les messages sont gardés par le serveur local (server.js).
// ============================================================

const LANTERN_API = "/api/lanternes";
const LANTERN_MAX_SHOWN = 30;

const dateFr = (iso) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Couleurs du lotus : pétales nacrés qui virent au violet vers la pointe, cœur doré
const LOTUS_COLORS = {
  outer: ["#f4ecff", "#d9c4f6", "#a77fdc"],
  middle: ["#fbf8ff", "#e7daf9", "#bc98ea"],
  inner: ["#ffffff", "#f1e8fc", "#cfb2f1"],
  vein: "rgba(120, 82, 190, 0.3)",
  stamen: "#f3c86a",
  pod: ["#efe9a6", "#b9b25c"],
  seed: "#857f3c"
};

// Un pétale pointu, de la base (0, 0) à la pointe (L, 0), large de 2W
function lotusPetal(ctx, L, W, colors) {
  const g = ctx.createLinearGradient(0, 0, L, 0);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(L * 0.3, -W, L * 0.78, -W * 0.85, L, 0);
  ctx.bezierCurveTo(L * 0.78, W * 0.85, L * 0.3, W, 0, 0);
  ctx.fill();
  // Nervure du milieu
  ctx.strokeStyle = LOTUS_COLORS.vein;
  ctx.lineWidth = Math.max(0.6, L * 0.012);
  ctx.beginPath();
  ctx.moveTo(L * 0.2, 0);
  ctx.lineTo(L * 0.86, 0);
  ctx.stroke();
}

// Lotus ouvert vu de dessus : trois couronnes de pétales et le cœur.
// night (0 → 1) : la nuit, le cœur luit doucement comme une lanterne.
function drawLotus(ctx, x, y, r, t, night) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.5) * 1.5);
  ctx.rotate(Math.sin(t * 0.3) * 0.05);

  // Ombre portée sur l'eau
  const sh = ctx.createRadialGradient(r * 0.1, r * 0.12, r * 0.2, r * 0.1, r * 0.12, r * 1.15);
  sh.addColorStop(0, "rgba(8, 5, 24, 0.45)");
  sh.addColorStop(1, "rgba(8, 5, 24, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(r * 0.1, r * 0.12, r * 1.15, 0, TAU);
  ctx.fill();

  // Trois couronnes, de la plus grande à la plus petite, décalées entre elles.
  // L'ombre douce de chaque pétale sépare les couronnes.
  ctx.shadowColor = "rgba(40, 20, 80, 0.35)";
  ctx.shadowBlur = r * 0.08;
  const rings = [
    { n: 8, L: r, W: r * 0.3, turn: 0, colors: LOTUS_COLORS.outer },
    { n: 8, L: r * 0.78, W: r * 0.28, turn: Math.PI / 8, colors: LOTUS_COLORS.middle },
    { n: 6, L: r * 0.54, W: r * 0.24, turn: Math.PI / 12, colors: LOTUS_COLORS.inner }
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.n; i++) {
      ctx.save();
      ctx.rotate(ring.turn + (i / ring.n) * TAU);
      lotusPetal(ctx, ring.L, ring.W, ring.colors);
      ctx.restore();
    }
  }
  ctx.shadowColor = "transparent";

  // Étamines dorées autour du cœur
  ctx.fillStyle = LOTUS_COLORS.stamen;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2, Math.max(1, r * 0.03), 0, TAU);
    ctx.fill();
  }
  // Le cœur (réceptacle) et ses graines
  const pod = ctx.createRadialGradient(-r * 0.04, -r * 0.04, 0, 0, 0, r * 0.15);
  pod.addColorStop(0, LOTUS_COLORS.pod[0]);
  pod.addColorStop(1, LOTUS_COLORS.pod[1]);
  ctx.fillStyle = pod;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = LOTUS_COLORS.seed;
  for (let i = 0; i < 7; i++) {
    const a = (i / 6) * TAU, d = i === 6 ? 0 : r * 0.08;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.8, r * 0.022), 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // La nuit : une lueur chaude monte du cœur
  if (night > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.8);
    g.addColorStop(0, `rgba(255, 214, 160, ${0.3 * night})`);
    g.addColorStop(0.35, `rgba(200, 170, 255, ${0.12 * night})`);
    g.addColorStop(1, "rgba(200, 170, 255, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 1.8, y - r * 1.8, r * 3.6, r * 3.6);
    ctx.restore();
  }
}

class LanternPond extends Pond {
  // Pas de koï ici : seulement l'eau et les lanternes
  drawKoi() {}

  paint() {
    super.paint();
    this.items ??= [];
    this.measure();
  }

  // La zone où les lanternes dérivent : le calque .lantern-layer, en coordonnées du canvas
  measure() {
    const layer = this.opts.layer, c = this.canvas.getBoundingClientRect(), r = layer.getBoundingClientRect();
    this.box = { x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height };
    this.size = Math.max(14, Math.min(22, Math.min(this.w, this.h) * 0.025));
    // Le lotus fleurit au milieu de l'étang, posé sur sa feuille
    const b = this.box;
    this.lotus = { x: b.x + b.w / 2, y: b.y + b.h / 2, r: Math.max(36, Math.min(92, Math.min(b.w, b.h) * 0.14)) };
    for (const it of this.items || []) this.keepInside(it);
  }

  keepInside(it) {
    const m = this.size * 2, b = this.box;
    it.x = Math.max(b.x + m, Math.min(b.x + b.w - m, it.x));
    it.y = Math.max(b.y + m, Math.min(b.y + b.h - m * 1.6, it.y));
    // Jamais posée sur le lotus
    const L = this.lotus, dx = it.x - L.x, dy = it.y - L.y, d = Math.hypot(dx, dy) || 1, min = L.r * 1.2 + this.size;
    if (d < min) {
      it.x = L.x + (dx / d) * min;
      it.y = L.y + (dy / d) * min;
    }
  }

  add(data, launched = false) {
    const b = this.box, rand = Math.random;
    const it = {
      data,
      x: launched ? b.x + b.w / 2 : b.x + b.w * (0.1 + rand() * 0.8),
      y: launched ? b.y + b.h - this.size * 3 : b.y + b.h * (0.1 + rand() * 0.75),
      vx: (rand() - 0.5) * 10, vy: launched ? -60 : (rand() - 0.5) * 8,
      rot: rand() * TAU, vr: (rand() - 0.5) * 0.12, ph: rand() * TAU
    };
    this.keepInside(it);
    this.items.push(it);
    if (this.items.length > LANTERN_MAX_SHOWN) this.items.shift();
    if (launched) {
      this.ripple(it.x, it.y, 2);
      this.ripple(it.x, it.y, 1);
    }
    return it;
  }

  step(dt) {
    this.t += dt;
    this.stepNight(dt);
    const b = this.box, m = this.size * 2;
    for (const it of this.items) {
      // Une lanterne survolée, sélectionnée au clavier ou ouverte s'immobilise
      if (it.hold) continue;
      // Dérive lente, freinée, qui rebondit doucement sur les bords
      it.vx += (Math.random() - 0.5) * 4 * dt;
      it.vy += (Math.random() - 0.5) * 4 * dt;
      it.vx *= Math.pow(0.6, dt);
      it.vy *= Math.pow(0.6, dt);
      const speed = Math.hypot(it.vx, it.vy);
      if (speed < 4) { it.vx += (it.vx / (speed || 1)) * 2 * dt; it.vy += (it.vy / (speed || 1)) * 2 * dt; }
      it.x += it.vx * dt;
      it.y += it.vy * dt;
      it.rot += it.vr * dt;
      if (it.x < b.x + m || it.x > b.x + b.w - m) it.vx *= -1;
      if (it.y < b.y + m || it.y > b.y + b.h - m * 1.6) it.vy *= -1;
      // Elles contournent le lotus en douceur
      const L = this.lotus, dx = it.x - L.x, dy = it.y - L.y, d = Math.hypot(dx, dy) || 1, near = L.r * 1.7 + this.size;
      if (d < near) {
        const push = (near - d) / near;
        it.vx += (dx / d) * push * 40 * dt;
        it.vy += (dy / d) * push * 40 * dt;
      }
      this.keepInside(it);
    }
    // Les lanternes s'écartent un peu les unes des autres
    for (let i = 0; i < this.items.length; i++) {
      for (let j = i + 1; j < this.items.length; j++) {
        const a = this.items[i], c = this.items[j];
        const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy) || 1, min = this.size * 4.5;
        if (d < min) {
          const push = ((min - d) / min) * 20 * dt;
          a.x -= (dx / d) * push; a.y -= (dy / d) * push;
          c.x += (dx / d) * push; c.y += (dy / d) * push;
        }
      }
    }
    for (const r of this.ripples) r.r += dt * (55 + r.strength * 25);
    this.ripples = this.ripples.filter((r) => r.r < r.max);
    this.opts.onMove?.(this.items);
  }

  render() {
    this.drawWater();
    this.drawRipples();
    const { ctx, w, h } = this;
    // Le lotus et sa feuille de nénuphar, au milieu de l'étang
    const L = this.lotus, m = Math.min(w, h);
    if (L) this.pad({ x: (L.x + L.r * 0.45) / w, y: (L.y + L.r * 0.3) / h, r: (L.r * 1.25) / m, rot: 2.4 }, this.t);
    // Sous les lanternes, l'eau s'assombrit la nuit ; elles brillent un peu le jour, beaucoup la nuit
    if (this.night > 0.005) {
      ctx.fillStyle = `rgba(6, 4, 22, ${0.45 * this.night})`;
      ctx.fillRect(0, 0, w, h);
    }
    if (L) drawLotus(ctx, L.x, L.y, L.r, this.t, this.night);
    const light = 0.35 + 0.65 * this.night;
    for (const it of this.items || []) drawLantern(ctx, it.x, it.y, this.size, it.rot, light, this.t, it.ph);
    this.opts.onMove?.(this.items || []);
  }
}

function initLanterns(section) {
  const pondEl = section.querySelector(".lantern-pond");
  const layer = section.querySelector(".lantern-layer");
  const card = section.querySelector(".lantern-card");
  const form = section.querySelector(".lantern-form");
  const status = form.querySelector(".lantern-form__status");
  const count = form.querySelector(".lantern-form__count");
  const empty = section.querySelector(".lantern-empty");
  let openItem = null;
  let pond = null;

  pond = new LanternPond(section.querySelector("canvas"), {
    host: pondEl,
    interactive: true,
    ambient: true,
    streaks: 14,
    layer,
    layout: (w, h) => {
      const size = Math.min(w, h) * 0.3;
      return { cx: w * 0.7, cy: h * 0.5, size, R: size * 0.4, speed: size * 0.2, pads: [] };
    },
    onMove: (items) => {
      // Chaque lanterne a un vrai bouton posé dessus, pour la souris et le clavier
      const box = pond?.box;
      if (!box) return;
      for (const it of items) {
        if (!it.button) continue;
        it.button.style.transform = `translate(${it.x - box.x}px, ${it.y - box.y}px)`;
      }
      if (openItem) placeCard(openItem);
    }
  });
  new ResizeObserver(() => pond.measure()).observe(layer);

  function makeButton(it) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lantern";
    b.setAttribute("aria-label", `Lire la lanterne de ${it.data.nom}`);
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-controls", card.id);
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      openItem === it ? closeCard(true) : openCard(it);
    });
    const hold = (on) => () => { it.hover = on; it.hold = on || openItem === it; };
    b.addEventListener("pointerenter", hold(true));
    b.addEventListener("pointerleave", hold(false));
    b.addEventListener("focus", hold(true));
    b.addEventListener("blur", hold(false));
    layer.append(b);
    it.button = b;
  }

  function placeCard(it) {
    const box = pond.box, cw = card.offsetWidth, ch = card.offsetHeight, s = pond.size;
    let left = it.x - box.x - cw / 2;
    left = Math.max(0, Math.min(box.w - cw, left));
    let top = it.y - box.y + s * 2.4;
    if (top + ch > box.h) top = it.y - box.y - s * 2.4 - ch;
    card.style.transform = `translate(${left}px, ${Math.max(0, top)}px)`;
  }

  function openCard(it) {
    if (openItem) {
      openItem.button.setAttribute("aria-expanded", "false");
      openItem.hold = openItem.hover;
    }
    openItem = it;
    it.hold = true;
    card.querySelector(".lantern-card__message").textContent = it.data.message;
    card.querySelector(".lantern-card__name").textContent = it.data.nom;
    card.querySelector(".lantern-card__date").textContent = dateFr(it.data.date);
    card.hidden = false;
    it.button.setAttribute("aria-expanded", "true");
    placeCard(it);
    pond.ripple(it.x, it.y, 1.2);
  }

  function closeCard(returnFocus) {
    if (!openItem) return;
    const it = openItem;
    openItem = null;
    it.hold = it.hover;
    card.hidden = true;
    it.button.setAttribute("aria-expanded", "false");
    if (returnFocus) it.button.focus({ preventScroll: true });
  }

  card.querySelector(".lantern-card__close").addEventListener("click", () => closeCard(true));
  section.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCard(true); });
  pondEl.addEventListener("click", (e) => {
    if (!e.target.closest(".lantern, .lantern-card, .lantern-form")) closeCard(false);
  });

  function showEmpty() {
    empty.hidden = pond.items.length > 0;
  }

  // Les lanternes déjà posées
  fetch(LANTERN_API)
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((list) => {
      for (const data of list.slice(-LANTERN_MAX_SHOWN)) makeButton(pond.add(data));
      showEmpty();
      pond.render();
      pond.start();
    })
    .catch(() => {
      empty.hidden = false;
      // En local sans serveur (fichier ouvert directement) : rappeler la commande ; en ligne : message neutre
      empty.textContent = location.protocol === "file:"
        ? "Les lanternes ont besoin du serveur du site pour s'allumer (npm run dev)."
        : "Les lanternes ne peuvent pas s'allumer pour le moment. Revenez un peu plus tard.";
    });

  // Compteur de caractères
  const textarea = form.elements.message;
  const updateCount = () => { count.textContent = `${textarea.value.length} / ${textarea.maxLength}`; };
  textarea.addEventListener("input", updateCount);
  updateCount();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const message = textarea.value.trim();
    if (message.length < 2) {
      status.textContent = "Écrivez au moins quelques mots.";
      textarea.focus();
      return;
    }
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    status.textContent = "La lanterne s'allume…";
    try {
      const r = await fetch(LANTERN_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom: form.elements.nom.value, message, site: form.elements.site.value })
      });
      // Le serveur répond en JSON ; sinon on garde le message par défaut ci-dessous
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error);
      if (data.id) {
        const it = pond.add(data, true);
        makeButton(it);
        showEmpty();
        pond.start();
      }
      form.reset();
      updateCount();
      status.textContent = "Votre lanterne flotte sur l'eau. Merci !";
    } catch (err) {
      // Seules les erreurs du serveur (en français) sont montrées ; une coupure réseau donne le message par défaut
      const fromServer = err instanceof Error && !(err instanceof TypeError) && err.message;
      status.textContent = fromServer || "La lanterne n'a pas pu être posée. Réessayez dans un instant.";
    } finally {
      button.disabled = false;
    }
  });
}
