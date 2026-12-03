/* Conversation page: the dot brains and the topic map toggle. Each brain takes its four
   activations (Planning, Big picture, Precision, Intuition) from data-act (site/conversation.py). */
(function () {
  const css = getComputedStyle(document.documentElement);
  const rgb = v => { const h = css.getPropertyValue(v).trim().replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const SIG = rgb('--signal');

  /* ---------- the dot brain, seen from above, front at the top (after the event demo) ---------- */
  const halfW = y => 0.8 * Math.pow(Math.max(0, 1 - y * y), 0.55) * (0.9 + 0.1 * y);
  function rand(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function buildDots(n, seed) {
    const r = rand(seed * 104729 + 7), pts = [];
    const add = (x, y, kind, size) => pts.push({ x, y, region: (y < 0 ? 0 : 2) + (x < 0 ? 0 : 1), size, phase: r() * 6.283, kind });
    for (let i = 0; i < Math.round(n * 0.22); i++) {
      const y = r() * 2 - 1, side = r() < 0.5 ? -1 : 1;
      if (r() < 0.24 && Math.abs(y) < 0.94) add(side * (0.05 + 0.012 * Math.sin(y * 9)), y, 0, 0.55 + r() * 0.4);
      else add(side * halfW(y) * (0.985 + r() * 0.03), y, 0, 0.6 + r() * 0.5);
    }
    const rows = 11, target = Math.round(n * 0.64);
    for (let made = 0, g = 0; made < target && g < target * 8; g++) {
      const row = Math.floor(r() * rows), side = r() < 0.5 ? -1 : 1, y0 = -0.92 + 1.84 * (row + 0.5) / rows;
      const x = side * (0.08 + r() * Math.max(0.05, halfW(y0) - 0.12)), ph = row * 1.9 + (side > 0 ? 0.7 : 0);
      const y = y0 + 0.06 * Math.sin(Math.abs(x) * 12 + ph) + 0.025 * Math.sin(Math.abs(x) * 31 + ph * 2) + (r() - 0.5) * 0.02;
      if (Math.abs(x) > halfW(y) * 0.95 || Math.abs(y) > 0.98) continue;
      add(x, y, 1, 0.55 + r() * 0.75); made++;
    }
    while (pts.length < n) { const y = r() * 2 - 1, x = (r() * 2 - 1) * halfW(y) * 0.95; if (Math.abs(x) >= 0.06) add(x, y, 2, 0.4 + r() * 0.5); }
    return pts;
  }
  const brains = [...document.querySelectorAll('canvas.brain')].map((c, i) => ({ c, pts: buildDots(520, i + 1), act: c.dataset.act.split(',').map(Number), seed: i }));
  function drawBrain(b) {
    const c = b.c, w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    const ctx = c.getContext('2d'), t = b.seed * 7.1, top = b.act.indexOf(Math.max(...b.act));
    const scale = Math.min(w / 1.9, h / 2.3), cx = w / 2, cy = h / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
    for (const p of b.pts) {
      const act = b.act[p.region], lit = p.region === top ? 1 : 0;
      const tw = 0.7 + 0.3 * Math.sin(t * (1.4 + lit * 1.6) + p.phase * 5);   // uneven dots, fixed per brain
      const a = Math.min(1, [0.55, 0.62, 0.22][p.kind] * (0.3 + 0.42 * act + 0.55 * lit) * tw * 1.8);
      const tint = 0.85 * lit, fog = 150 + 50 * act;
      const col = [fog + (SIG[0] - fog) * tint, fog + 3 + (SIG[1] - fog - 3) * tint, fog + 14 + (SIG[2] - fog - 14) * tint].map(Math.round);
      ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx + p.x * scale, cy + p.y * scale, Math.max(0.85, p.size * (scale / 95)) * (1 + 0.45 * lit), 0, 6.283); ctx.fill();
    }
  }
  brains.forEach(drawBrain);

  /* ---------- topic map toggle ---------- */
  const heat = document.querySelector('table.heat');
  function setHeat(mode) {
    heat.dataset.mode = mode;
    document.querySelectorAll('[data-heat-desc]').forEach(x => { x.hidden = x.dataset.heatDesc !== mode; });
    heat.querySelectorAll('td b').forEach(b => { b.textContent = mode === 'pressure' ? b.dataset.p : b.dataset.o; });
    document.querySelectorAll('[data-heat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.heat === mode));
  }
  document.querySelectorAll('[data-heat]').forEach(b => b.addEventListener('click', () => setHeat(b.dataset.heat)));
  if (heat) setHeat('pressure');

  let raf; addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => brains.forEach(drawBrain)); });
})();
