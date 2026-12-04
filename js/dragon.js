// ============================================================
// L'étang des projets : brume, fusion des koï, dragon gardien
//
// D'après la légende, la carpe koï qui remonte la cascade devient
// un dragon. Ici, après la brume, les deux koï (le sombre et le clair)
// tournent ensemble en se rapprochant, accélèrent, se fondent en une
// perle de lumière, et le dragon sort de la perle en se déroulant :
// un flanc prune, un flanc nacré, comme le yin et le yang.
//
// États : "veiled" (sous la brume) → "merging" (fusion) → "dragon"
// ============================================================

// Durées de chaque temps de la séquence, en secondes
const MIST_CLEAR = 2.2;   // la brume se dissipe
const DANCE = 3.6;        // les koï tournent ensemble et se rapprochent doucement
const SPIRAL = 2.4;       // ils accélèrent et se fondent dans la perle
const EMERGE = 3.4;       // le dragon sort de la perle et se déroule
const DRAGON_HOLD = 0.5;  // pause avant l'apparition des nénuphars

// Couleurs accordées à la palette du site : prune violacé et nacre lavande
const DRAGON_COLORS = {
  dark: ["#55377a", "#2c1a48"],
  pearl: ["#efe8ff", "#c4b3ee"],
  scaleDark: "rgba(140, 110, 190, 0.5)",
  scalePearl: "rgba(150, 125, 215, 0.55)",
  legDark: "#6a4a92",
  legPearl: "#c4b3ee",
  crest: "#a796ff",
  fin: "rgba(205, 191, 245, 0.45)",
  ray: "rgba(239, 232, 255, 0.35)",
  scale: "rgba(150, 125, 215, 0.45)",
  horn: "#cdbff5",
  hornTip: "#efe8ff",
  claw: "#efe8ff",
  eye: "#cdbff5",
  pupil: "#120d2e",
  whisker: "#b9a8ee",
  mane: ["rgba(167, 150, 255, 0.65)", "rgba(167, 150, 255, 0)"],
  rim: "rgba(239, 232, 255, 0.35)",
  edge: "16, 8, 32",
  light: "239, 232, 255"
};

const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

// Points le long d'une courbe de Bézier quadratique
function quadPoints(x0, y0, cx, cy, x1, y1, k = 12) {
  return Array.from({ length: k + 1 }, (_, i) => {
    const u = i / k, v = 1 - u;
    return { x: v * v * x0 + 2 * v * u * cx + u * u * x1, y: v * v * y0 + 2 * v * u * cy + u * u * y1 };
  });
}

// Trait qui s'affine de w0 à w1 (cornes, moustaches, griffes)
function taperedStroke(ctx, pts, w0, w1, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  for (let i = 1; i < pts.length; i++) {
    ctx.lineWidth = Math.max(0.6, w0 + (w1 - w0) * (i / (pts.length - 1)));
    ctx.beginPath();
    ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
    ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }
}
const easeOut = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

// La perle : celle qui naît de la fusion, puis celle que le dragon garde
function drawPearl(ctx, x, y, r) {
  if (r <= 0.5) return;
  ctx.fillStyle = "rgba(8, 5, 24, 0.35)";
  ctx.beginPath();
  ctx.arc(x + r * 0.25, y + r * 0.4, r, 0, TAU);
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.6, "#e4d9fb");
  g.addColorStop(1, "#a796ff");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

class Dragon {
  constructor() {
    this.n = 80;
    this.pts = [];
    this.ang = [];
    this.look = 0;
    this.grow = 1;
  }

  // Le corps s'enroule en spirale autour de la perle, la tête à l'extérieur.
  // emerge (0 → 1) : le dragon sort de la perle la tête la première et se déroule.
  pose(cx, cy, R, theta, t, pointer, emerge = 1) {
    const n = this.n, turns = 1.1, lag = 1 - emerge;
    this.S = R;
    this.cx = cx;
    this.cy = cy;
    this.t = t;
    this.grow = 0.65 + 0.35 * emerge;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const v = u + lag;
      const a = theta - v * turns * TAU;
      let r;
      if (v <= 1) {
        // Spirale de garde, qui se resserre vers la queue, avec des ondulations de serpent
        const wave = Math.sin(v * 9 - t * 1.4) * R * 0.08 * Math.min(1, v * 5);
        r = R * (1 - 0.45 * v) + wave;
      } else {
        // Encore dans la perle : le chemin rentre jusqu'au centre
        r = R * 0.55 * Math.max(0, 2 - v);
      }
      this.pts[i] = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    }
    for (let i = 0; i < n; i++) {
      const p = this.pts[Math.max(0, i - 1)], q = this.pts[Math.min(n - 1, i + 1)];
      this.ang[i] = Math.atan2(p.y - q.y, p.x - q.x);
    }

    // La tête se tourne doucement vers le curseur
    let goal = 0;
    if (pointer && pointer.active) {
      const h = this.pts[0];
      goal = wrapAngle(Math.atan2(pointer.y - h.y, pointer.x - h.x) - this.ang[0]);
      goal = Math.max(-0.6, Math.min(0.6, goal));
    }
    this.look += (goal - this.look) * 0.08;
  }

  // Cou, poitrail large, puis un corps qui s'affine jusqu'à la queue
  width(u) {
    const S = this.S * this.grow;
    if (u < 0.04) return S * 0.09;
    const chest = 1 + 0.4 * Math.exp(-Math.pow((u - 0.14) / 0.09, 2));
    return S * (0.014 + 0.11 * Math.pow(1 - (u - 0.04) / 0.96, 0.8) * chest);
  }

  edges() {
    const left = [], right = [];
    for (let i = 0; i < this.n; i++) {
      const a = this.ang[i], w = this.width(i / (this.n - 1));
      const nx = -Math.sin(a), ny = Math.cos(a), p = this.pts[i];
      left.push({ x: p.x + nx * w, y: p.y + ny * w });
      right.push({ x: p.x - nx * w, y: p.y - ny * w });
    }
    return { left, right };
  }

  // Contour lissé passant par une suite de points
  curve(ctx, ring, ox = 0, oy = 0) {
    const mid = (i) => {
      const p = ring[i % ring.length], q = ring[(i + 1) % ring.length];
      return { x: (p.x + q.x) / 2 + ox, y: (p.y + q.y) / 2 + oy };
    };
    const s = mid(0);
    ctx.moveTo(s.x, s.y);
    for (let i = 1; i <= ring.length; i++) {
      const e = mid(i), p = ring[i % ring.length];
      ctx.quadraticCurveTo(p.x + ox, p.y + oy, e.x, e.y);
    }
  }

  draw(ctx) {
    const P = this.pts, n = this.n, S = this.S * this.grow, t = this.t, C = DRAGON_COLORS;
    const { left, right } = this.edges();
    const body = [...left, ...right.slice().reverse()];

    // Ombre sur le fond de l'étang
    ctx.fillStyle = "rgba(8, 5, 24, 0.38)";
    ctx.beginPath();
    this.curve(ctx, body, S * 0.045, S * 0.07);
    ctx.fill();

    // Pattes et queue, sous le corps
    for (const u of [0.12, 0.47]) this.legs(ctx, Math.round(u * (n - 1)));
    const ta = this.ang[n - 1], tail = P[n - 1];
    const flick = Math.sin(t * 2.4) * 0.3;
    for (const side of [1, -1]) {
      drawFin(ctx, tail.x, tail.y, ta + Math.PI + side * 0.5 + flick, S * 0.42, S * 0.13 * side, C.fin, C.ray, 9);
    }

    // Corps : flanc nacré, puis flanc prune d'un côté de l'échine
    ctx.save();
    ctx.beginPath();
    this.curve(ctx, body);
    const gp = ctx.createLinearGradient(this.cx - S, this.cy - S, this.cx + S, this.cy + S);
    gp.addColorStop(0, C.pearl[0]);
    gp.addColorStop(1, C.pearl[1]);
    ctx.fillStyle = gp;
    ctx.fill();
    ctx.clip();

    ctx.beginPath();
    this.curve(ctx, [...left, ...P.slice().reverse()]);
    const gd = ctx.createLinearGradient(this.cx - S, this.cy - S, this.cx + S, this.cy + S);
    gd.addColorStop(0, C.dark[0]);
    gd.addColorStop(1, C.dark[1]);
    ctx.fillStyle = gd;
    ctx.fill();

    // Les deux points du yin-yang : un clair sur le flanc sombre, un sombre sur le flanc clair
    const di = Math.round(0.28 * (n - 1)), da = this.ang[di], dw = this.width(0.28);
    for (const side of [1, -1]) {
      ctx.fillStyle = side > 0 ? C.pearl[0] : C.pupil;
      ctx.beginPath();
      ctx.arc(P[di].x - Math.sin(da) * dw * 0.5 * side, P[di].y + Math.cos(da) * dw * 0.5 * side, dw * 0.28, 0, TAU);
      ctx.fill();
    }

    // Écailles arrondies sur tout le corps, puis le volume (flancs dans l'ombre, reflet sur l'échine)
    ctx.lineWidth = Math.max(0.8, S * 0.006);
    drawScales(ctx, P, this.ang, (i) => this.width(i / (n - 1)), 3, n - 2, S * 0.03, C.scale, 3);
    shadeBody(ctx, () => { ctx.beginPath(); this.curve(ctx, body); }, P.slice(2, n - 2), S * 1.2, C.edge, C.light);
    ctx.restore();

    ctx.beginPath();
    this.curve(ctx, body);
    ctx.strokeStyle = C.rim;
    ctx.lineWidth = Math.max(1, S * 0.006);
    ctx.stroke();

    // Crête le long de l'échine : des épines incurvées, iris à la base, nacrées à la pointe
    for (let i = 3; i < n - 6; i += 2) {
      const a = this.ang[i], u = i / (n - 1), hgt = S * 0.11 * (1 - u * 0.75);
      const p = P[i], bx = Math.cos(a), by = Math.sin(a), nx = -by, ny = bx, half = S * 0.022;
      const tx = p.x - bx * hgt + nx * hgt * 0.3, ty = p.y - by * hgt + ny * hgt * 0.3;
      const g = ctx.createLinearGradient(p.x, p.y, tx, ty);
      g.addColorStop(0, C.crest);
      g.addColorStop(1, C.hornTip);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(p.x + bx * half, p.y + by * half);
      ctx.quadraticCurveTo(p.x - bx * hgt * 0.3 + nx * hgt * 0.4, p.y - by * hgt * 0.3 + ny * hgt * 0.4, tx, ty);
      ctx.quadraticCurveTo(p.x - bx * hgt * 0.4, p.y - by * hgt * 0.4, p.x - bx * half, p.y - by * half);
      ctx.closePath();
      ctx.fill();
    }

    this.head(ctx);
    drawPearl(ctx, this.cx, this.cy, this.S * 0.14);
  }

  // Une paire de pattes musclées à griffes crochues, de chaque côté du corps
  legs(ctx, i) {
    const P = this.pts, S = this.S * this.grow, a = this.ang[i], w = this.width(i / (this.n - 1));
    const step = Math.sin(this.t * 1.6 + i) * 0.25;
    for (const side of [1, -1]) {
      const nx = -Math.sin(a) * side, ny = Math.cos(a) * side;
      const bx = P[i].x + nx * w * 0.6, by = P[i].y + ny * w * 0.6;
      // Cuisse vers l'extérieur, puis jambe vers l'arrière : une courbe qui s'affine
      const la = a + side * (Math.PI / 2 - 0.2 + step * side);
      const kx = bx + Math.cos(la) * S * 0.17, ky = by + Math.sin(la) * S * 0.17;
      const fa = la + side * 0.9;
      const fx = kx + Math.cos(fa) * S * 0.13, fy = ky + Math.sin(fa) * S * 0.13;
      const limb = quadPoints(bx, by, kx, ky, fx, fy, 10);
      taperedStroke(ctx, limb, S * 0.085, S * 0.05, "#1a0f2c");
      taperedStroke(ctx, limb, S * 0.07, S * 0.038, side > 0 ? DRAGON_COLORS.legDark : DRAGON_COLORS.legPearl);
      // Trois griffes recourbées
      for (const c of [-0.55, 0, 0.55]) {
        const ca = fa + c, len = S * 0.075;
        const tipX = fx + Math.cos(ca) * len, tipY = fy + Math.sin(ca) * len;
        const hook = quadPoints(fx, fy, fx + Math.cos(ca) * len * 0.8 + Math.cos(ca + side * 1.2) * len * 0.3,
          fy + Math.sin(ca) * len * 0.8 + Math.sin(ca + side * 1.2) * len * 0.3, tipX, tipY, 6);
        taperedStroke(ctx, hook, S * 0.022, S * 0.004, DRAGON_COLORS.claw);
      }
    }
  }

  head(ctx) {
    const S = this.S * this.grow, t = this.t, C = DRAGON_COLORS, p = this.pts[0];
    const a = this.ang[0] + this.look;
    const hl = S * 0.46, hw = S * 0.17;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(a);
    ctx.lineCap = "round";

    // Crinière : des mèches en forme de flammes, qui s'effacent vers la pointe
    for (let k = 0; k < 12; k++) {
      const side = k % 2 ? 1 : -1, off = (k >> 1) * 0.24;
      const wave = Math.sin(t * 2 + k) * hw * 0.5;
      const x0 = -hl * (0.02 + off * 0.35), y0 = side * hw * 0.6;
      const tx = -hl * (1.1 + off), ty = side * hw * (1.3 + off) - wave;
      const g = ctx.createLinearGradient(x0, y0, tx, ty);
      g.addColorStop(0, C.mane[0]);
      g.addColorStop(1, C.mane[1]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0, y0 - side * hw * 0.18);
      ctx.quadraticCurveTo(-hl * (0.55 + off), side * hw * (2.1 + off) + wave, tx, ty);
      ctx.quadraticCurveTo(-hl * (0.5 + off), side * hw * (1.5 + off) + wave, x0, y0 + side * hw * 0.18);
      ctx.closePath();
      ctx.fill();
    }

    // Moustaches, longues et souples, qui s'affinent jusqu'à la pointe
    for (const side of [1, -1]) {
      const sway = Math.sin(t * 1.8 + side) * hw * 1.2;
      const p0 = [hl * 0.9, side * hw * 0.42], c1 = [hl * 1.4, side * hw * 1.8];
      const c2 = [hl * 0.2, side * hw * 3.6 + sway], p3 = [-hl * 1.3, side * hw * 3.9 - sway];
      const pts = Array.from({ length: 21 }, (_, i) => {
        const u = i / 20, v = 1 - u;
        return {
          x: v * v * v * p0[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * p3[0],
          y: v * v * v * p0[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * p3[1]
        };
      });
      taperedStroke(ctx, pts, S * 0.016, S * 0.003, C.whisker);
    }

    // Tête : arcades sourcilières en bosse, museau long et arrondi, crâne courbe
    const shape = () => {
      ctx.beginPath();
      ctx.moveTo(-hl * 0.1, -hw * 0.85);
      ctx.bezierCurveTo(hl * 0.15, -hw * 1.25, hl * 0.45, -hw * 1.05, hl * 0.62, -hw * 0.7);
      ctx.quadraticCurveTo(hl * 0.8, -hw * 0.62, hl * 1.0, -hw * 0.55);
      ctx.quadraticCurveTo(hl * 1.14, 0, hl * 1.0, hw * 0.55);
      ctx.quadraticCurveTo(hl * 0.8, hw * 0.62, hl * 0.62, hw * 0.7);
      ctx.bezierCurveTo(hl * 0.45, hw * 1.05, hl * 0.15, hw * 1.25, -hl * 0.1, hw * 0.85);
      ctx.quadraticCurveTo(-hl * 0.32, 0, -hl * 0.1, -hw * 0.85);
      ctx.closePath();
    };
    shape();
    ctx.fillStyle = C.pearl[0];
    ctx.fill();
    ctx.save();
    shape();
    ctx.clip();
    ctx.fillStyle = C.dark[0];
    ctx.fillRect(-hl, 0, hl * 3, hw * 2);

    // Petites écailles sur le crâne, puis le volume de la tête
    ctx.strokeStyle = C.scale;
    ctx.lineWidth = Math.max(0.6, S * 0.004);
    for (let r = 0; r < 4; r++) {
      for (let c = -2; c <= 2; c++) {
        const x = -hl * 0.05 + r * hl * 0.13, y = (c + (r % 2) * 0.5) * hw * 0.32;
        ctx.beginPath();
        ctx.arc(x, y, hw * 0.13, Math.PI / 2, Math.PI * 1.5);
        ctx.stroke();
      }
    }
    for (const [k, al] of [[0.5, 0.14], [0.28, 0.16]]) {
      ctx.strokeStyle = `rgba(${C.edge}, ${al})`;
      ctx.lineWidth = hw * k;
      shape();
      ctx.stroke();
    }
    // Arête du museau et arcades sourcilières, plus claires
    ctx.strokeStyle = `rgba(${C.light}, 0.3)`;
    ctx.lineWidth = hw * 0.12;
    ctx.beginPath();
    ctx.moveTo(hl * 0.2, 0);
    ctx.lineTo(hl * 0.95, 0);
    for (const side of [1, -1]) {
      ctx.moveTo(hl * 0.28, side * hw * 0.9);
      ctx.quadraticCurveTo(hl * 0.45, side * hw * 1.02, hl * 0.62, side * hw * 0.78);
    }
    ctx.stroke();
    ctx.restore();

    shape();
    ctx.strokeStyle = C.rim;
    ctx.lineWidth = Math.max(1, S * 0.006);
    ctx.stroke();

    // Cornes en bois de cerf : une branche principale et deux andouillers, effilés
    for (const side of [1, -1]) {
      const beam = quadPoints(hl * 0.15, side * hw * 0.55, -hl * 0.35, side * hw * 1.3, -hl * 1.0, side * hw * 1.95, 14);
      taperedStroke(ctx, beam, S * 0.04, S * 0.008, C.horn);
      for (const [j, len] of [[5, 0.8], [9, 0.65]]) {
        const b = beam[j];
        const tine = quadPoints(b.x, b.y, b.x - hl * 0.04, b.y + side * hw * 0.5, b.x - hl * 0.14, b.y + side * hw * len);
        taperedStroke(ctx, tine, S * 0.022, S * 0.005, C.horn);
      }
    }

    // Yeux avec reflet, et narines
    for (const side of [1, -1]) {
      ctx.fillStyle = C.pupil;
      ctx.beginPath();
      ctx.ellipse(hl * 0.45, side * hw * 0.62, hw * 0.25, hw * 0.17, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = C.eye;
      ctx.beginPath();
      ctx.ellipse(hl * 0.45, side * hw * 0.62, hw * 0.21, hw * 0.13, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = C.pupil;
      ctx.beginPath();
      ctx.ellipse(hl * 0.47, side * hw * 0.62, hw * 0.06, hw * 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(hl * 0.43, side * hw * 0.58, hw * 0.035, 0, TAU);
      ctx.fill();
      ctx.fillStyle = C.pupil;
      ctx.beginPath();
      ctx.ellipse(hl * 0.92, side * hw * 0.24, hw * 0.07, hw * 0.04, side * 0.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}

class DragonPond extends Pond {
  // Lance la séquence ; onDragon est appelé une fois le dragon posé
  reveal(onDragon) {
    if (this.state !== "veiled") return;
    this.onDragon = onDragon;
    if (reduceMotion) {
      this.state = "dragon";
      this.mistGone = true;
      this.dragonAlpha = 1;
      this.dragon.pose(this.layout.cx, this.layout.cy, this.layout.coil, 0, this.t, null, 1);
      this.render();
      onDragon?.();
      return;
    }
    this.state = "merging";
    this.t0 = this.t;
    this.start();
  }

  paint() {
    super.paint();
    const rand = rng(33), { w, h } = this;
    this.state ??= "veiled";
    this.dragon ??= new Dragon();
    this.theta ??= 0;
    this.dragonTheta ??= 0;
    this.koiAlpha ??= 1;
    this.dragonAlpha ??= 0;
    this.emerge ??= 0;
    this.pearl ??= 0;
    this.calm ??= { active: false };
    // Nappes de brume, plus denses vers le bas de l'étang
    this.mist = Array.from({ length: 26 }, () => ({
      x: rand(), y: 0.22 + rand() * 0.85,
      r: Math.max(w, h) * (0.12 + rand() * 0.16),
      a: 0.1 + rand() * 0.14,
      ph: rand() * TAU
    }));
  }

  step(dt) {
    if (!this.mist) return super.step(dt);
    this.t += dt;
    this.stepNight(dt);
    const L = this.layout, t = this.t;
    let R = L.R * (1 + 0.08 * Math.sin(t * 0.35)), spin = 1, pointer = this.pointer;

    if (this.state === "merging") {
      const tau = t - this.t0;
      pointer = this.calm; // pendant la fusion, les koï ignorent le curseur

      if (tau < DANCE) {
        // 1. Ils tournent ensemble, face à face, et se rapprochent doucement
        const d = smooth(tau / DANCE);
        R = L.R * (1 - 0.5 * d);
        spin = 1 + 0.3 * d;
      } else if (tau < DANCE + SPIRAL) {
        // 2. Ils accélèrent en spirale et se fondent dans une perle de lumière
        const s = (tau - DANCE) / SPIRAL;
        R = L.R * 0.5 * (1 - 0.9 * smooth(s));
        spin = 1.3 + 3.2 * s * s;
        this.koiAlpha = 1 - smooth((s - 0.6) / 0.4);
        this.pearl = smooth((s - 0.45) / 0.55);
      } else {
        this.koiAlpha = 0;
        this.pearl = 1;
        if (!this.burst) {
          this.burst = true;
          for (const s of [1, 2, 3, 4.5]) this.ripple(L.cx, L.cy, s);
        }
        // 3. Le dragon sort de la perle et se déroule jusqu'à sa garde
        const e = (tau - DANCE - SPIRAL) / EMERGE;
        this.emerge = easeOut(e);
        this.dragonAlpha = smooth(e / 0.12);
        if (e >= 1 + DRAGON_HOLD / EMERGE) {
          this.state = "dragon";
          this.emerge = 1;
          this.onDragon?.();
        }
      }
      for (const k of this.koi) k.turnBoost = 3 * spin;
    }

    // Les koï suivent leur cercle à la vitesse qu'il faut pour rester face à face
    const w = (L.speed / L.R) * spin;
    this.theta += w * dt;
    if (this.koiAlpha > 0) {
      const speed = Math.max(L.speed * 0.35, w * R);
      this.koi.forEach((k, i) => {
        const a = this.theta + i * Math.PI + 0.55;
        k.update(dt, t, { x: L.cx + Math.cos(a) * R, y: L.cy + Math.sin(a) * R }, speed, pointer);
      });
    }

    if (this.dragonAlpha > 0) {
      // En sortant, le dragon tourne un peu plus vite, puis ralentit jusqu'à sa garde
      this.dragonTheta += (0.1 + 0.9 * (1 - this.emerge)) * dt;
      this.dragon.pose(L.cx, L.cy, L.coil, this.dragonTheta, t, this.state === "dragon" ? this.pointer : null, this.emerge);
    }

    if (this.state !== "veiled" && !this.mistGone) {
      this.mistClear = Math.min(1, (t - this.t0) / MIST_CLEAR);
      if (this.mistClear >= 1) this.mistGone = true;
    }

    if (this.opts.ambient && this.state !== "merging" && Math.random() < dt * 0.35) {
      this.ripple(L.cx + (Math.random() - 0.5) * L.R * 3, L.cy + (Math.random() - 0.5) * L.R * 3, 0.6);
    }
    for (const r of this.ripples) r.r += dt * (55 + r.strength * 25);
    this.ripples = this.ripples.filter((r) => r.r < r.max);
  }

  render() {
    if (!this.mist) return super.render();
    const ctx = this.ctx, L = this.layout;
    this.drawWater();
    if (this.koiAlpha > 0) {
      ctx.globalAlpha = this.koiAlpha;
      this.drawKoi();
      ctx.globalAlpha = 1;
    }
    if (this.dragonAlpha > 0) {
      ctx.globalAlpha = this.dragonAlpha;
      this.dragon.draw(ctx);
      ctx.globalAlpha = 1;
    } else if (this.pearl > 0) {
      // La perle naît au centre pendant que les koï s'y fondent
      drawPearl(ctx, L.cx, L.cy, L.coil * 0.14 * this.pearl);
    }
    this.drawRipples();
    this.drawNight();
    if (!this.mistGone) this.drawMist();
  }

  // La brume : un voile violet, puis des nappes claires qui dérivent.
  // En se dissipant, elles s'éloignent du centre et s'effacent.
  drawMist() {
    const { ctx, w, h, t } = this, L = this.layout;
    const c = smooth(this.mistClear || 0);
    const veil = ctx.createLinearGradient(0, 0, 0, h);
    veil.addColorStop(0, "rgba(36, 28, 92, 0)");
    veil.addColorStop(0.28, `rgba(36, 28, 92, ${0.62 * (1 - c)})`);
    veil.addColorStop(1, `rgba(36, 28, 92, ${0.7 * (1 - c)})`);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);

    for (const m of this.mist) {
      let x = m.x * w + Math.sin(t * 0.18 + m.ph) * 30;
      let y = m.y * h + Math.cos(t * 0.13 + m.ph) * 14;
      const dx = x - L.cx, dy = y - L.cy, d = Math.hypot(dx, dy) || 1;
      x += (dx / d) * c * w * 0.35;
      y += (dy / d) * c * h * 0.25;
      const r = m.r * (1 + c * 0.8), a = m.a * (1 - c);
      if (a <= 0.002) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(214, 202, 250, ${a})`);
      g.addColorStop(1, "rgba(214, 202, 250, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
}
