(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "fireworks-background";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const palettes = [
    ["#ff425b", "#ff8a88", "#fff0d6"],
    ["#ffd145", "#ff963e", "#fff4bb"],
    ["#77df76", "#b9f568", "#e8ffbb"],
    ["#ff526d", "#ffd145", "#85dd69"]
  ];
  let width = 0, height = 0, particles = [], nextBurst = 0;
  let frame = 0, last = 0, lastPaint = 0, burstCount = 0;

  function burst(x, y, strength = 1) {
    const mobile = width < 600;
    const count = mobile ? 48 : 76;
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const ring = Math.random() < .32;
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count + Math.random() * .045;
      const speed = (ring ? 3.5 + Math.random() * .65 : 2.1 + Math.random() * 3.2) * strength;
      particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        life: 75 + Math.random() * 38, age: 0,
        color: palette[Math.random() < .18 ? 2 : Math.random() < .22 ? 1 : 0],
        size: 1.1 + Math.random() * 1.5,
        sparkle: Math.random() * Math.PI * 2
      });
    }
    // Keep the animation bounded on smaller devices.
    if (particles.length > 650) particles.splice(0, particles.length - 650);
  }

  function draw(dt) {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    for (const p of particles) {
      const fade = Math.pow(Math.max(0, 1 - p.age / p.life), 1.15);
      const shimmer = .72 + .28 * Math.sin(p.age * .38 + p.sparkle);
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = .22 * fade;
      ctx.lineWidth = p.size * 3.5;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 5, p.y - p.vy * 5);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalAlpha = .95 * fade * shimmer;
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 4, p.y - p.vy * 4);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * .85, 0, Math.PI * 2);
      ctx.fill();
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(.986, dt);
      p.vy = p.vy * Math.pow(.986, dt) + .032 * dt;
      p.age += dt;
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    particles = particles.filter(p => p.age < p.life);
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    particles = [];
    if (motion.matches) {
      burst(width * .49, Math.min(55, height * .08), .8);
      burst(width * .12, height * .43, .85);
      particles.forEach(p => { p.x += p.vx * 22; p.y += p.vy * 22; p.age = 22; });
      draw(0);
    }
  }

  function tick(time) {
    if (motion.matches || document.hidden) { frame = 0; return; }
    // Limit drawing to roughly 40 frames per second.
    if (!lastPaint || time - lastPaint >= 24) {
      const dt = last ? Math.min((time - last) / 16.67, 3) : 1;
      last = time;
      lastPaint = time;
      if (time >= nextBurst) {
        if (burstCount % 3 === 0) {
          // The clear space between the logo and the 2027 balloons.
          burst(width * (.43 + Math.random() * .18), 30 + Math.random() * 44, .82);
        } else {
          const left = Math.random() < .5;
          const x = width * (left ? .04 + Math.random() * .19 : .77 + Math.random() * .19);
          burst(x, height * (.18 + Math.random() * .66), .85 + Math.random() * .35);
        }
        burstCount++;
        nextBurst = time + 570 + Math.random() * 470;
      }
      draw(dt);
    }
    frame = requestAnimationFrame(tick);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    lastPaint = 0;
    nextBurst = 0;
    burstCount = 0;
    resize();
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }

  window.addEventListener("resize", refresh);
  document.addEventListener("visibilitychange", refresh);
  motion.addEventListener("change", refresh);
  refresh();
})();
