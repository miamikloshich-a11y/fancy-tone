(() => {
  'use strict';
  const canvas = document.getElementById('dotHover'), dots = window.HOME_DOTS;
  if (!canvas || !dots) return;
  const ctx = canvas.getContext('2d'), photo = new Image();
  const trailLife = 1150, delayTime = 85, attackTime = 260, gridSize = 64;
  const minRadius = 64, maxRadius = 240, speedForMaxRadius = 1600;
  const grid = new Map();
  dots.forEach((dot, i) => {
    const key = Math.floor(dot[0] / gridSize) + ',' + Math.floor(dot[1] / gridSize);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(i);
  });
  let width = 0, height = 0, dpr = 1, scale = 1, ox = 0, oy = 0;
  let frame = 0, head = null, trail = [], ready = false, speed = 0;
  function resize() {
    width = innerWidth; height = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    scale = Math.max(width / 1536, height / 1024);
    ox = (width - 1536 * scale) / 2; oy = (height - 1024 * scale) / 2;
    head = null; trail = []; speed = 0; requestDraw();
  }
  function requestDraw() { if (!frame) frame = requestAnimationFrame(draw); }
  function addInfluence(weights, cx, cy, radius, weight) {
    const minX = Math.floor(((cx - radius - ox) / scale) / gridSize);
    const maxX = Math.floor(((cx + radius - ox) / scale) / gridSize);
    const minY = Math.floor(((cy - radius - oy) / scale) / gridSize);
    const maxY = Math.floor(((cy + radius - oy) / scale) / gridSize);
    for (let gy = minY; gy <= maxY; gy++) for (let gx = minX; gx <= maxX; gx++) {
      const cell = grid.get(gx + ',' + gy);
      if (!cell) continue;
      for (const i of cell) {
        const dot = dots[i], dx = ox + dot[0] * scale - cx, dy = oy + dot[1] * scale - cy;
        const dist2 = dx * dx + dy * dy;
        if (dist2 >= radius * radius) continue;
        const t = Math.pow(1 - Math.sqrt(dist2) / radius, 1.5) * weight;
        if (t > (weights.get(i) || 0)) weights.set(i, t);
      }
    }
  }
  const smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  function draw(now) {
    frame = 0;
    if (!ready) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(photo, ox, oy, 1536 * scale, 1024 * scale);
    trail = trail.filter(p => now - p.time < trailLife);
    const weights = new Map();
    for (const p of trail) {
      const elapsed = Math.max(0, now - p.time), age = Math.min(1, elapsed / trailLife);
      const entry = Math.max(0, Math.min(1, (elapsed - delayTime) / attackTime));
      addInfluence(weights, p.x, p.y, p.radius, smooth(entry) * (1 - smooth(age)));
    }
    if (weights.size) {
      ctx.fillStyle = '#080808'; ctx.beginPath();
      for (const [i, t] of weights) {
        const [dx, dy, r] = dots[i], px = ox + dx * scale, py = oy + dy * scale;
        const size = r * scale * (1 + 1.15 * t);
        ctx.moveTo(px + size, py); ctx.arc(px, py, size, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    if (trail.length) requestDraw();
  }
  photo.onload = () => { ready = true; document.body.classList.add('dots-ready'); resize(); };
  photo.src = 'home-halftone.png';
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const now = performance.now(), next = {x: e.pageX, y: e.pageY, time: now};
    if (next.y > height) { head = null; speed = 0; return; }
    if (head) {
      const distance = Math.hypot(next.x - head.x, next.y - head.y);
      const dt = Math.max(8, now - head.time);
      if (distance > 0) {
        const previousSpeed = dt > 180 ? 0 : speed;
        const measured = Math.min(speedForMaxRadius * 2, distance / dt * 1000);
        speed = previousSpeed + (measured - previousSpeed) * (1 - Math.exp(-Math.min(dt, 100) / 90));
        const radius = minRadius + (maxRadius - minRadius) * Math.min(1, speed / speedForMaxRadius);
        const steps = Math.min(80, Math.ceil(distance / 10));
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          trail.push({x: head.x + (next.x - head.x) * t, y: head.y + (next.y - head.y) * t,
            time: head.time + (now - head.time) * t, radius});
        }
        if (trail.length > 400) trail.splice(0, trail.length - 400);
      }
    }
    head = next; requestDraw();
  }, {passive: true});
  function leave() { head = null; speed = 0; requestDraw(); }
  window.addEventListener('scroll', leave, {passive: true});
  document.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('resize', resize);
  resize();
})();
