// ============================================================
// Lucioles : la nuit, de petites lumières dérivent sur toute la page.
// Un canvas fixe, transparent aux clics, au-dessus du contenu.
// ============================================================

(function fireflies() {
  const COUNT = 26;
  const canvas = document.createElement("canvas");
  canvas.className = "fireflies";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  const rand = rng(48);
  let w = 0, h = 0, t = 0, glow = nightTarget(), running = false;

  const flies = Array.from({ length: COUNT }, () => ({
    x: rand(), y: rand(), vx: 0, vy: 0,
    ph: rand() * TAU, blink: 0.6 + rand() * 1.2, size: 0.8 + rand() * 0.8
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    if (glow < 0.01) return;
    ctx.globalCompositeOperation = "lighter";
    for (const f of flies) {
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * f.blink + f.ph), 2);
      const a = glow * (0.15 + 0.85 * pulse);
      const x = f.x * w, y = f.y * h, r = 9 * f.size;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(240, 255, 170, ${0.55 * a})`);
      g.addColorStop(1, "rgba(240, 255, 170, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = `rgba(250, 255, 215, ${a})`;
      ctx.beginPath();
      ctx.arc(x, y, 1.4 * f.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  // Vol hésitant : chaque luciole change un peu de direction à chaque instant
  function step(dt) {
    t += dt;
    glow += (nightTarget() - glow) * Math.min(1, dt * 0.6);
    for (const f of flies) {
      f.vx = f.vx * 0.96 + (rand() - 0.5) * 0.0009;
      f.vy = f.vy * 0.96 + (rand() - 0.5) * 0.0009 - 0.00004;
      f.x = (f.x + f.vx * dt * 6 + 1) % 1;
      f.y = (f.y + f.vy * dt * 6 + 1) % 1;
    }
  }

  function start() {
    if (running) return;
    running = true;
    let prev = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      step(dt);
      draw();
      // Le jour, une fois les lucioles éteintes, on arrête de dessiner
      if (document.hidden || (nightTarget() === 0 && glow < 0.01)) { running = false; ctx.clearRect(0, 0, w, h); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener("resize", resize);
  if (reduceMotion) {
    // Lucioles immobiles, juste posées dans la nuit
    const still = () => { glow = nightTarget(); draw(); };
    still();
    window.addEventListener("timechange", still);
    window.addEventListener("resize", still);
    return;
  }
  window.addEventListener("timechange", start);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
  if (glow > 0) start();
})();
