/*
 * Interactive pixel field for the home page hero.
 * A grid of "pixels" that light up, shift colour and drift away from the
 * pointer (mouse or touch). Each visit picks a new palette and seed, so the
 * field is never the same twice. Clicking / tapping sends a pixel ripple.
 * Lightweight: plain canvas 2D, pauses when off-screen or tab hidden,
 * and shows a still frame when the visitor prefers reduced motion.
 */
(function () {
  const canvas = document.querySelector('.hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;

  // Palettes drawn from the series colours of the site.
  const palettes = [
    ['#ff3b4e', '#3df5c8', '#ecebe6'],          // signal red + cyan
    ['#E63946', '#1F6FB2', '#ecebe6'],          // Aca Toy / Prague
    ['#C77D1A', '#ff3b4e', '#3df5c8'],          // Futuridades
    ['#8B4A9C', '#3df5c8', '#ecebe6'],          // Stochastic artist
    ['#2E8B57', '#ff3b4e', '#ecebe6'],          // Thays
  ];
  const palette = palettes[Math.floor(Math.random() * palettes.length)];
  const seed = Math.random() * 1000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, dpr = 1, cell = 18, cols = 0, rows = 0;
  let pixels = [];
  const pointer = { x: -9999, y: -9999, active: false };
  const ripples = [];
  let running = false, visible = true, t = 0;

  function noise(x, y) {
    // cheap smooth pseudo-noise
    return (
      Math.sin(x * 0.11 + seed) * Math.cos(y * 0.13 - seed * 0.7) +
      Math.sin((x + y) * 0.05 + seed * 1.3)
    ) * 0.5;
  }

  function resize() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = W < 600 ? 16 : 20;
    cols = Math.ceil(W / cell) + 1;
    rows = Math.ceil(H / cell) + 1;
    pixels = [];
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const n = noise(i, j);
        pixels.push({
          i, j,
          base: Math.max(0, n) * 0.22,                    // generative pattern
          color: palette[(i * 7 + j * 3 + Math.floor(seed)) % palette.length],
          energy: 0,
          ox: 0, oy: 0,
        });
      }
    }
    if (!running) draw();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.016;
    const R = Math.min(W, H) * (W < 600 ? 0.45 : 0.4);

    for (const p of pixels) {
      const cx = p.i * cell + cell / 2;
      const cy = p.j * cell + cell / 2;

      // pointer influence
      let target = 0;
      if (pointer.active) {
        const dx = cx - pointer.x, dy = cy - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < R) {
          const f = 1 - d / R;
          target = f * f;
          p.ox += (dx / (d || 1)) * f * 1.6;
          p.oy += (dy / (d || 1)) * f * 1.6;
        }
      }
      // ripples
      for (const rp of ripples) {
        const d = Math.hypot(cx - rp.x, cy - rp.y);
        const band = Math.abs(d - rp.r);
        if (band < 40) target = Math.max(target, (1 - band / 40) * rp.life);
      }

      p.energy += (target - p.energy) * 0.12;
      p.ox *= 0.9; p.oy *= 0.9;

      const shimmer = reduceMotion ? 0 : Math.max(0, Math.sin(t * 1.2 + p.i * 0.3 + p.j * 0.2 + seed)) * 0.05;
      const a = p.base + shimmer + p.energy * 0.9;
      if (a < 0.02) continue;

      const size = (cell - 6) * (0.35 + p.energy * 0.65 + p.base);
      ctx.globalAlpha = Math.min(a, 1);
      ctx.fillStyle = p.energy > 0.05 ? p.color : '#ecebe6';
      ctx.fillRect(cx - size / 2 + p.ox, cy - size / 2 + p.oy, size, size);
    }
    ctx.globalAlpha = 1;

    for (let k = ripples.length - 1; k >= 0; k--) {
      ripples[k].r += 9;
      ripples[k].life *= 0.965;
      if (ripples[k].life < 0.03) ripples.splice(k, 1);
    }
  }

  function loop() {
    if (!running) return;
    draw();
    requestAnimationFrame(loop);
  }

  function start() {
    if (running || reduceMotion || !visible || document.hidden) return;
    running = true;
    requestAnimationFrame(loop);
  }
  function stop() { running = false; }

  function setPointer(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    pointer.x = clientX - r.left;
    pointer.y = clientY - r.top;
    pointer.active = true;
    if (reduceMotion) draw();
  }

  hero.addEventListener('pointermove', e => setPointer(e.clientX, e.clientY));
  hero.addEventListener('pointerleave', () => { pointer.active = false; });
  hero.addEventListener('pointerdown', e => {
    setPointer(e.clientX, e.clientY);
    ripples.push({ x: pointer.x, y: pointer.y, r: 0, life: 1 });
    if (ripples.length > 6) ripples.shift();
  });
  hero.addEventListener('touchend', () => { pointer.active = false; }, { passive: true });

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    visible ? start() : stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  window.addEventListener('resize', resize);

  resize();
  // a first ripple so visitors notice it is alive
  if (!reduceMotion) setTimeout(() => ripples.push({ x: W * 0.72, y: H * 0.45, r: 0, life: 1 }), 600);
  start();
})();
