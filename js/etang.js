// ============================================================
// L'étang : eau peinte, reflets, ondes, nénuphars décoratifs
// et les deux koï (Koi) qui nagent en yin-yang (Pond).
// Ce fichier ne touche pas la page tout seul : js/main.js crée
// les étangs avec leurs réglages.
// ============================================================

const TAU = Math.PI * 2;
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Graine fixe : la peinture de l'eau est identique à chaque chargement
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Couleurs des deux koï : le sombre (prune) et le clair (nacre).
// edge / light : teintes de l'ombrage de volume (bords et reflet de l'échine)
const KOI_STYLES = {
  dark: {
    body: ["#4a2e62", "#321e48", "#1c1028"], scale: "rgba(140, 110, 185, 0.45)",
    fin: "rgba(92, 66, 128, 0.55)", ray: "rgba(190, 170, 230, 0.3)",
    spot: "#f4ecff", eye: "#120d2e", rim: "rgba(240, 220, 255, 0.18)",
    edge: "10, 5, 24", light: "205, 185, 245"
  },
  light: {
    body: ["#ffffff", "#efe6ff", "#cbb9f2"], scale: "rgba(150, 125, 215, 0.42)",
    fin: "rgba(236, 226, 255, 0.45)", ray: "rgba(255, 255, 255, 0.45)",
    spot: "#1a1238", eye: "#1a1238", rim: "rgba(255, 255, 255, 0.5)",
    edge: "105, 85, 165", light: "255, 255, 255"
  }
};

// Jour et nuit : 0 le jour, 1 la nuit (réglé par js/nuit.js sur <html data-time>)
const nightTarget = () => (document.documentElement.dataset.time === "night" ? 1 : 0);

// Mélange deux couleurs #rrggbb (k = 0 → a, k = 1 → b)
function mixColor(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(", ")})`;
}

// Lanterne de papier posée sur l'eau, vue de dessus (tōrō nagashi).
// light (0 → 1) : éteinte, papier lavande ; allumée, papier chaud, lueur et reflets.
function drawLantern(ctx, x, y, s, rot, light, t, phase) {
  const flicker = 0.85 + 0.15 * Math.sin(t * 7 + phase) * Math.sin(t * 3.1 + phase * 2);
  const L = Math.max(0, Math.min(1, light)) * flicker;
  if (L > 0.01) {
    ctx.save();
    // La lueur éclaire l'eau (et les koï qui passent dessous)
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, s * 6);
    g.addColorStop(0, `rgba(255, 176, 110, ${0.4 * L})`);
    g.addColorStop(0.4, `rgba(255, 150, 95, ${0.15 * L})`);
    g.addColorStop(1, "rgba(255, 150, 95, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - s * 6, y - s * 6, s * 12, s * 12);
    // Reflets : de petites vagues de lumière qui tremblent sous la lanterne
    ctx.strokeStyle = `rgba(255, 205, 150, ${0.45 * L})`;
    ctx.lineWidth = Math.max(1, s * 0.12);
    ctx.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      const yy = y + s * (1.7 + k * 0.7), ww = s * (1.4 - k * 0.25);
      const off = Math.sin(t * 1.5 + phase + k) * s * 0.4;
      ctx.beginPath();
      ctx.moveTo(x - ww + off, yy);
      ctx.quadraticCurveTo(x + off, yy + s * 0.18, x + ww + off, yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = "rgba(8, 5, 24, 0.4)";
  ctx.fillRect(-s * 0.85, -s * 0.75, s * 2.2, s * 2.2);
  // Socle en bois sombre
  ctx.fillStyle = "#2a1b2e";
  ctx.fillRect(-s * 1.1, -s * 1.1, s * 2.2, s * 2.2);
  // Papier
  const p = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.25);
  p.addColorStop(0, mixColor("#efe8ff", "#fff3d9", L));
  p.addColorStop(1, mixColor("#c9bde8", "#ffb36e", L));
  ctx.fillStyle = p;
  ctx.fillRect(-s * 0.86, -s * 0.86, s * 1.72, s * 1.72);
  // Cadre et croisillon
  ctx.strokeStyle = "#2a1b2e";
  ctx.lineWidth = Math.max(1, s * 0.13);
  ctx.strokeRect(-s * 0.86, -s * 0.86, s * 1.72, s * 1.72);
  ctx.beginPath();
  ctx.moveTo(-s * 0.86, 0);
  ctx.lineTo(s * 0.86, 0);
  ctx.moveTo(0, -s * 0.86);
  ctx.lineTo(0, s * 0.86);
  ctx.stroke();
  // La flamme, vue par l'ouverture du haut
  if (L > 0.01) {
    ctx.fillStyle = `rgba(255, 246, 215, ${0.95 * L})`;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.28, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// Volume : bords assombris et reflet le long de l'échine.
// À appeler pendant que le corps sert de découpe (ctx.clip).
function shadeBody(ctx, outline, spine, size, edgeRgb, lightRgb) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  for (const [k, a] of [[0.12, 0.08], [0.075, 0.1], [0.04, 0.14]]) {
    ctx.strokeStyle = `rgba(${edgeRgb}, ${a})`;
    ctx.lineWidth = size * k;
    outline();
    ctx.stroke();
  }
  for (const [k, a] of [[0.07, 0.08], [0.035, 0.12], [0.012, 0.2]]) {
    ctx.strokeStyle = `rgba(${lightRgb}, ${a})`;
    ctx.lineWidth = size * k;
    ctx.beginPath();
    spine.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
  }
}

// Écailles en arcs qui se chevauchent, rangées décalées, bord arrondi vers la queue
function drawScales(ctx, P, ang, widthAt, from, to, radius, color, cols) {
  ctx.strokeStyle = color;
  for (let i = from; i < to; i++) {
    const a = ang[i], w = widthAt(i), nx = -Math.sin(a), ny = Math.cos(a);
    const off = (i % 2) * 0.5;
    for (let k = -cols + off; k <= cols; k += 1) {
      const f = k / (cols + 0.4);
      if (Math.abs(f) > 0.92) continue;
      ctx.beginPath();
      ctx.arc(P[i].x + nx * f * w, P[i].y + ny * f * w, radius, a + Math.PI / 2, a + Math.PI * 1.5);
      ctx.stroke();
    }
  }
}

// Nageoire translucide avec ses rayons
function drawFin(ctx, x, y, a, len, wid, color, rayColor, rays = 6) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.3, -wid, len * 0.85, -wid * 0.9, len, 0);
  ctx.bezierCurveTo(len * 0.75, wid * 0.35, len * 0.3, wid * 0.3, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = rayColor;
  ctx.lineWidth = Math.max(0.6, Math.abs(wid) * 0.05);
  ctx.beginPath();
  for (let j = 1; j <= rays; j++) {
    const s = j / (rays + 1);
    ctx.moveTo(0, 0);
    ctx.lineTo(len * (0.3 + 0.68 * s), -wid * 0.78 * Math.sin(Math.PI * (0.25 + 0.75 * s)));
  }
  ctx.stroke();
  ctx.restore();
}

class Koi {
  constructor(x, y, size, style, phase) {
    this.n = 18;
    this.size = size;
    this.seg = size / this.n;
    this.style = KOI_STYLES[style];
    this.phase = phase;
    this.angle = phase;
    this.boost = 0;
    this.pts = Array.from({ length: this.n }, (_, i) => ({
      x: x - Math.cos(phase) * i * this.seg, y: y - Math.sin(phase) * i * this.seg
    }));
  }

  update(dt, t, target, speed, pointer) {
    const head = this.pts[0];
    let desired = Math.atan2(target.y - head.y, target.x - head.x);

    // Le koï s'écarte du curseur
    if (pointer.active) {
      const dx = head.x - pointer.x, dy = head.y - pointer.y;
      const d = Math.hypot(dx, dy), reach = this.size * 1.1;
      if (d < reach) {
        const w = 1 - d / reach;
        const flee = Math.atan2(dy, dx);
        desired += wrapAngle(flee - desired) * Math.min(1, w * 1.6);
        this.boost = Math.max(this.boost, w);
      }
    }

    // turnBoost : virages plus serrés, utilisé quand les koï fusionnent (js/dragon.js)
    const turn = (1.9 + this.boost * 3 + (this.turnBoost || 0)) * dt;
    this.angle += Math.max(-turn, Math.min(turn, wrapAngle(desired - this.angle)));
    this.boost *= Math.pow(0.25, dt);

    const sway = Math.sin(t * (5 + this.boost * 6) + this.phase) * 0.32;
    const v = speed * (1 + this.boost * 2.4);
    head.x += Math.cos(this.angle + sway) * v * dt;
    head.y += Math.sin(this.angle + sway) * v * dt;

    // Chaque segment suit le précédent : le corps ondule tout seul
    for (let i = 1; i < this.n; i++) {
      const p = this.pts[i], q = this.pts[i - 1];
      const a = Math.atan2(p.y - q.y, p.x - q.x);
      p.x = q.x + Math.cos(a) * this.seg;
      p.y = q.y + Math.sin(a) * this.seg;
    }
    this.t = t;
  }

  // Silhouette de koï vue de dessus : tête arrondie, dos large au premier tiers,
  // puis un pédoncule fin avant la queue
  width(u) {
    const s = this.size;
    if (u < 0.1) return s * 0.12 * (0.7 + 0.3 * Math.sin((u / 0.1) * Math.PI / 2));
    if (u < 0.32) return s * 0.12 * (1 + 0.1 * Math.sin(((u - 0.1) / 0.22) * Math.PI));
    return s * 0.12 * Math.max(0.1, 1 - Math.pow((u - 0.32) / 0.68, 1.4) * 0.92);
  }

  frame() {
    const P = this.pts, n = this.n, left = [], right = [], ang = [];
    for (let i = 0; i < n; i++) {
      const a = i < n - 1
        ? Math.atan2(P[i].y - P[i + 1].y, P[i].x - P[i + 1].x)
        : ang[i - 1];
      ang.push(a);
      const w = this.width(i / (n - 1));
      const nx = -Math.sin(a), ny = Math.cos(a);
      left.push({ x: P[i].x + nx * w, y: P[i].y + ny * w });
      right.push({ x: P[i].x - nx * w, y: P[i].y - ny * w });
    }
    return { left, right, ang };
  }

  bodyPath(ctx, f, ox = 0, oy = 0) {
    const P = this.pts, a0 = f.ang[0], w0 = this.width(0);
    const nose = { x: P[0].x + Math.cos(a0) * w0 * 1.1, y: P[0].y + Math.sin(a0) * w0 * 1.1 };
    const ring = [nose, ...f.left, ...f.right.slice().reverse()];
    ctx.beginPath();
    const m = (i) => {
      const p = ring[i % ring.length], q = ring[(i + 1) % ring.length];
      return { x: (p.x + q.x) / 2 + ox, y: (p.y + q.y) / 2 + oy };
    };
    const s = m(0);
    ctx.moveTo(s.x, s.y);
    for (let i = 1; i <= ring.length; i++) {
      const p = ring[i % ring.length], e = m(i);
      ctx.quadraticCurveTo(p.x + ox, p.y + oy, e.x, e.y);
    }
    ctx.closePath();
  }

  draw(ctx) {
    const P = this.pts, n = this.n, st = this.style, t = this.t || 0, s = this.size;
    const f = this.frame();
    const widthAt = (i) => this.width(i / (n - 1));

    // Ombre portée sur le fond de l'étang
    ctx.save();
    ctx.fillStyle = "rgba(8, 5, 24, 0.35)";
    this.bodyPath(ctx, f, s * 0.05, s * 0.07);
    ctx.fill();
    ctx.restore();

    // Nageoires pectorales, ventrales et queue, sous le corps, avec leurs rayons
    const flap = Math.sin(t * 4.2 + this.phase) * 0.28;
    const fa = f.ang[3], fw = widthAt(3);
    for (const side of [1, -1]) {
      const bx = P[3].x - Math.sin(fa) * fw * side * 0.8, by = P[3].y + Math.cos(fa) * fw * side * 0.8;
      drawFin(ctx, bx, by, fa + Math.PI - side * (1.05 + flap), s * 0.27, -s * 0.08 * side, st.fin, st.ray, 7);
      const va = f.ang[8];
      const vx = P[8].x - Math.sin(va) * widthAt(8) * side * 0.6;
      const vy = P[8].y + Math.cos(va) * widthAt(8) * side * 0.6;
      drawFin(ctx, vx, vy, va + Math.PI - side * (0.6 - flap * 0.5), s * 0.17, -s * 0.05 * side, st.fin, st.ray, 5);
    }
    // Queue en deux lobes longs et souples
    const ta = f.ang[n - 1], tail = P[n - 1];
    const flick = Math.sin(t * 5 + this.phase + 1.2) * 0.35;
    for (const side of [1, -1]) {
      drawFin(ctx, tail.x, tail.y, ta + Math.PI + side * 0.38 + flick, s * 0.42, s * 0.12 * side, st.fin, st.ray, 9);
    }

    // Corps
    ctx.save();
    this.bodyPath(ctx, f);
    const g = ctx.createLinearGradient(f.left[4].x, f.left[4].y, f.right[4].x, f.right[4].y);
    g.addColorStop(0, st.body[0]);
    g.addColorStop(0.5, st.body[1]);
    g.addColorStop(1, st.body[2]);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();

    // Le point du yin-yang au plus large du corps, aux bords fondus
    const spot = ctx.createRadialGradient(P[5].x, P[5].y, 0, P[5].x, P[5].y, s * 0.068);
    spot.addColorStop(0, st.spot);
    spot.addColorStop(0.75, st.spot);
    spot.addColorStop(1, `${st.spot}00`);
    ctx.fillStyle = spot;
    ctx.beginPath();
    ctx.arc(P[5].x, P[5].y, s * 0.068, 0, TAU);
    ctx.fill();

    // Écailles arrondies, de la nuque au pédoncule
    ctx.lineWidth = Math.max(0.8, s * 0.004);
    drawScales(ctx, P, f.ang, widthAt, 3, n - 3, this.seg * 0.62, st.scale, 2.5);

    // Volume : flancs dans l'ombre, reflet sur le dos
    shadeBody(ctx, () => this.bodyPath(ctx, f), P.slice(1, n - 2), s, st.edge, st.light);

    // Opercule : la ligne des ouïes derrière la tête
    const ga = f.ang[2], gw = widthAt(2);
    ctx.strokeStyle = `rgba(${st.edge}, 0.35)`;
    ctx.lineWidth = Math.max(0.8, s * 0.006);
    ctx.beginPath();
    ctx.arc(P[2].x + Math.cos(ga) * gw * 0.6, P[2].y + Math.sin(ga) * gw * 0.6, gw * 1.05, ga + Math.PI * 0.62, ga + Math.PI * 1.38);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    this.bodyPath(ctx, f);
    ctx.strokeStyle = st.rim;
    ctx.lineWidth = Math.max(1, s * 0.005);
    ctx.stroke();
    ctx.restore();

    // Nageoire dorsale : une fine voile translucide le long du dos
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = st.fin;
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    for (let i = 7; i <= 13; i++) {
      const sway = Math.sin(t * 3 + i * 0.6 + this.phase) * s * 0.008;
      const a = f.ang[i], x = P[i].x - Math.sin(a) * sway, y = P[i].y + Math.cos(a) * sway;
      i === 7 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Yeux sur les côtés de la tête, avec un reflet ; barbillons au museau
    const ea = f.ang[0], ew = this.width(0) * 0.82;
    for (const side of [1, -1]) {
      const nx = -Math.sin(ea) * side, ny = Math.cos(ea) * side;
      const ex = P[0].x + nx * ew - Math.cos(ea) * s * 0.01, ey = P[0].y + ny * ew - Math.sin(ea) * s * 0.01;
      ctx.fillStyle = "rgba(230, 220, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.02, 0, TAU);
      ctx.fill();
      ctx.fillStyle = st.eye;
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.013, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(ex - s * 0.004, ey - s * 0.005, s * 0.004, 0, TAU);
      ctx.fill();

      const mx = P[0].x + Math.cos(ea) * this.width(0) + nx * s * 0.02;
      const my = P[0].y + Math.sin(ea) * this.width(0) + ny * s * 0.02;
      const curl = Math.sin(t * 3 + side + this.phase) * s * 0.01;
      ctx.strokeStyle = st.ray;
      ctx.lineWidth = Math.max(0.8, s * 0.004);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.quadraticCurveTo(mx + nx * s * 0.04 + curl, my + ny * s * 0.04, mx + nx * s * 0.05 - Math.cos(ea) * s * 0.03, my + ny * s * 0.05 - Math.sin(ea) * s * 0.03);
      ctx.stroke();
    }
  }
}

class Pond {
  // opts : host (zone qui écoute la souris), interactive, ambient (ondes spontanées),
  // streaks (nombre de reflets), lanterns (lanternes qui s'allument la nuit),
  // layout(w, h) → { cx, cy, size, R, speed, pads }
  constructor(canvas, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.opts = opts;
    this.pointer = { x: 0, y: 0, active: false };
    this.ripples = [];
    this.lastRipple = { x: -1e4, y: -1e4, t: 0 };
    this.t = 0;
    this.visible = true;
    this.night = nightTarget();
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    // Quand la nuit tombe (ou se lève), on relance l'animation pour la transition
    window.addEventListener("timechange", () => {
      if (reduceMotion) { this.night = nightTarget(); this.render(); }
      else this.start();
    });

    if (opts.interactive && !reduceMotion) {
      const host = opts.host;
      host.addEventListener("pointermove", (e) => this.move(e));
      host.addEventListener("pointerdown", (e) => { this.move(e); this.ripple(this.pointer.x, this.pointer.y, 1.6); });
      host.addEventListener("pointerleave", () => { this.pointer.active = false; });
    }

    new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible && !reduceMotion) this.start();
    }).observe(canvas);

    if (reduceMotion) {
      for (let i = 0; i < 240; i++) this.step(1 / 60);
      this.render();
    }
  }

  resize() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = r.width;
    this.h = r.height;
    this.canvas.width = Math.round(r.width * dpr);
    this.canvas.height = Math.round(r.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.layout = this.opts.layout(this.w, this.h);
    this.paint();
    const L = this.layout;
    if (!this.koi) {
      this.koi = [
        new Koi(L.cx + L.R, L.cy, L.size, "dark", Math.PI / 2),
        new Koi(L.cx - L.R, L.cy, L.size, "light", -Math.PI / 2)
      ];
    } else {
      for (const k of this.koi) { k.size = L.size; k.seg = L.size / k.n; }
    }
    if (reduceMotion && this.koi) this.render();
  }

  // Fond peint une seule fois : touches de pinceau anguleuses et tourbillons de lumière
  paint() {
    const { w, h } = this, L = this.layout;
    const off = document.createElement("canvas");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    off.width = Math.round(w * dpr);
    off.height = Math.round(h * dpr);
    const c = off.getContext("2d");
    c.scale(dpr, dpr);
    const rand = rng(7);
    const tones = ["74, 58, 168", "52, 44, 140", "38, 30, 98", "92, 76, 196", "30, 50, 140", "120, 96, 210"];
    const count = Math.round((w * h) / 2600);
    for (let i = 0; i < count; i++) {
      const x = rand() * w, y = rand() * h;
      const len = 18 + rand() * 70, wid = 6 + rand() * 22;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(y - L.cy, x - L.cx) + Math.PI / 2 + (rand() - 0.5) * 0.9);
      c.fillStyle = `rgba(${tones[Math.floor(rand() * tones.length)]}, ${0.05 + rand() * 0.14})`;
      c.beginPath();
      c.moveTo(-len / 2, -wid / 2);
      c.lineTo(len / 2, -wid / 2 + (rand() - 0.5) * 8);
      c.lineTo(len / 2 - 6, wid / 2);
      c.lineTo(-len / 2 + 4, wid / 2 + (rand() - 0.5) * 6);
      c.closePath();
      c.fill();
      c.restore();
    }
    this.texture = off;
    // Lanternes de nuit : elles dérivent lentement et s'allument au crépuscule.
    // layout.lanternArea = [gauche, droite, haut, bas] en fractions : leur zone, loin du texte.
    const [x0, x1, y0, y1] = L.lanternArea || [0.06, 0.94, 0.1, 0.94];
    this.lanterns = Array.from({ length: this.opts.lanterns || 0 }, () => ({
      x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0),
      vx: (rand() - 0.5) * 0.008, vy: (rand() - 0.5) * 0.006,
      rot: rand() * TAU, vr: (rand() - 0.5) * 0.06, ph: rand() * TAU
    }));
    this.streaks = Array.from({ length: this.opts.streaks }, () => ({
      r: L.R * (0.55 + rand() * 2.6),
      start: rand() * TAU,
      len: 0.4 + rand() * 1.4,
      speed: (0.03 + rand() * 0.06) * (rand() < 0.8 ? 1 : -1),
      alpha: 0.08 + rand() * 0.16,
      width: 0.8 + rand() * 1.6
    }));
  }

  move(e) {
    const r = this.canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - r.left;
    this.pointer.y = e.clientY - r.top;
    this.pointer.active = true;
    const lr = this.lastRipple;
    if (Math.hypot(this.pointer.x - lr.x, this.pointer.y - lr.y) > 38 && this.t - lr.t > 0.06) {
      this.ripple(this.pointer.x, this.pointer.y, 1);
      lr.x = this.pointer.x; lr.y = this.pointer.y; lr.t = this.t;
    }
  }

  // Une onde à la surface ; strength agrandit le cercle
  ripple(x, y, strength) {
    this.ripples.push({ x, y, r: 2, max: 70 * strength + 20, strength });
    if (this.ripples.length > 40) this.ripples.shift();
    if (reduceMotion) return;
    this.start();
  }

  start() {
    if (this.running || reduceMotion) return;
    this.running = true;
    let prev = performance.now();
    const tick = (now) => {
      if (!this.visible || document.hidden) { this.running = false; return; }
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      this.step(dt);
      this.render();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // La nuit s'installe en quelques secondes ; les lanternes dérivent
  stepNight(dt) {
    this.night += (nightTarget() - this.night) * Math.min(1, dt * 0.6);
    if (Math.abs(nightTarget() - this.night) < 0.002) this.night = nightTarget();
    const [x0, x1, y0, y1] = this.layout.lanternArea || [0.06, 0.94, 0.1, 0.94];
    for (const l of this.lanterns || []) {
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.rot += l.vr * dt;
      if ((l.x < x0 && l.vx < 0) || (l.x > x1 && l.vx > 0)) l.vx *= -1;
      if ((l.y < y0 && l.vy < 0) || (l.y > y1 && l.vy > 0)) l.vy *= -1;
    }
  }

  step(dt) {
    this.t += dt;
    this.stepNight(dt);
    const L = this.layout, t = this.t;
    // Le point visé tourne à la vitesse de nage : les koï épousent le cercle au lieu de le traverser
    const theta = t * (L.speed / L.R);
    const R = L.R * (1 + 0.08 * Math.sin(t * 0.35));
    this.koi.forEach((k, i) => {
      const a = theta + i * Math.PI + 0.55;
      k.update(dt, t, { x: L.cx + Math.cos(a) * R, y: L.cy + Math.sin(a) * R }, L.speed, this.pointer);
    });
    if (this.opts.ambient && Math.random() < dt * 0.35) {
      this.ripple(L.cx + (Math.random() - 0.5) * L.R * 3, L.cy + (Math.random() - 0.5) * L.R * 3, 0.6);
    }
    for (const r of this.ripples) r.r += dt * (55 + r.strength * 25);
    this.ripples = this.ripples.filter((r) => r.r < r.max);
  }

  render() {
    this.drawWater();
    this.drawKoi();
    this.drawRipples();
    this.drawPads();
    this.drawNight();
  }

  // La nuit : l'eau s'assombrit, puis les lanternes s'allument par-dessus
  drawNight() {
    if (this.night < 0.005) return;
    const { ctx, w, h } = this;
    ctx.fillStyle = `rgba(6, 4, 22, ${0.45 * this.night})`;
    ctx.fillRect(0, 0, w, h);
    const s = Math.max(11, Math.min(18, Math.min(w, h) * 0.02));
    ctx.globalAlpha = this.night;
    for (const l of this.lanterns || []) drawLantern(ctx, l.x * w, l.y * h, s, l.rot, this.night, this.t, l.ph);
    ctx.globalAlpha = 1;
  }

  // Eau peinte et reflets de lumière
  drawWater() {
    const { ctx, w, h } = this, L = this.layout, t = this.t;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.texture, 0, 0, w, h);

    ctx.lineCap = "round";
    for (const s of this.streaks) {
      ctx.strokeStyle = `rgba(205, 191, 245, ${s.alpha})`;
      ctx.lineWidth = s.width;
      ctx.beginPath();
      const a = s.start + t * s.speed;
      ctx.ellipse(L.cx, L.cy, s.r, s.r * 0.92, 0.3, a, a + s.len);
      ctx.stroke();
    }
  }

  drawKoi() {
    for (const k of this.koi) k.draw(this.ctx);
  }

  drawPads() {
    for (const p of this.layout.pads || []) this.pad(p, this.t);
  }

  drawRipples() {
    const ctx = this.ctx;
    for (const r of this.ripples) {
      const life = 1 - r.r / r.max;
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = `rgba(230, 220, 255, ${life * 0.55})`;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, TAU);
      ctx.stroke();
      if (r.r > 14) {
        ctx.strokeStyle = `rgba(230, 220, 255, ${life * 0.3})`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r * 0.55, 0, TAU);
        ctx.stroke();
      }
    }
  }

  // Feuille de nénuphar décorative : disque échancré, nervures, léger balancement
  pad(p, t) {
    const ctx = this.ctx, m = Math.min(this.w, this.h);
    const x = p.x * this.w, y = p.y * this.h + Math.sin(t * 0.5 + p.rot) * 2;
    const r = p.r * m, rot = p.rot + Math.sin(t * 0.25 + p.rot) * 0.06;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = "rgba(8, 5, 24, 0.4)";
    ctx.beginPath();
    ctx.moveTo(r * 0.08, r * 0.1);
    ctx.arc(r * 0.08, r * 0.1, r, 0.22, TAU - 0.22);
    ctx.closePath();
    ctx.fill();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, "#6f9a52");
    g.addColorStop(0.55, "#3f6b3e");
    g.addColorStop(1, "#24452e");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, 0.22, TAU - 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(180, 215, 140, 0.28)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 9; i++) {
      const a = 0.22 + (i / 9) * (TAU - 0.44);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(190, 225, 150, 0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.22, TAU - 0.22);
    ctx.stroke();
    ctx.restore();
  }
}

// La même eau peinte sous les sections : une tuile raccordée sur ses bords, générée une fois
function paintWaterTile(sections) {
  const size = 480, c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d"), rand = rng(21);
  const tones = ["74, 58, 168", "52, 44, 140", "92, 76, 196", "30, 50, 140"];
  for (let i = 0; i < 90; i++) {
    const x = rand() * size, y = rand() * size, len = 20 + rand() * 60, wid = 6 + rand() * 16;
    const rot = (rand() - 0.5) * 1.2 + 0.4;
    const fill = `rgba(${tones[Math.floor(rand() * tones.length)]}, ${0.06 + rand() * 0.1})`;
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      g.save();
      g.translate(x + dx, y + dy);
      g.rotate(rot);
      g.fillStyle = fill;
      g.fillRect(-len / 2, -wid / 2, len, wid);
      g.restore();
    }
  }
  const url = `url(${c.toDataURL()})`;
  sections.forEach((s) => {
    s.style.backgroundImage = `${url}, ${getComputedStyle(s).backgroundImage}`;
  });
}
