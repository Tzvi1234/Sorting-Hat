// Ambient light for the mockups: drifting dust in the candlelight, and a slow parallax on the photo.
// Respects reduced motion.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('canvas.dust').forEach((cv) => {
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let w, h, motes;
    const size = () => {
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      motes = Array.from({ length: Math.round((w * h) / 5200) }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.4 + 0.3,
        vx: (Math.random() - 0.5) * 0.08, vy: -Math.random() * 0.14 - 0.02,
        a: Math.random() * 0.6 + 0.15, p: Math.random() * Math.PI * 2,
      }));
    };
    size(); addEventListener('resize', size);
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        if (!still) { m.x += m.vx; m.y += m.vy; if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; } }
        const tw = 0.6 + 0.4 * Math.sin(t / 900 + m.p);
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,214,150,${m.a * tw})`; ctx.fill();
      }
      if (!still) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  });

  if (still) return;
  document.querySelectorAll('[data-parallax]').forEach((scr) => {
    const layers = scr.querySelectorAll('[data-depth]');
    scr.addEventListener('pointermove', (e) => {
      const r = scr.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach((l) => { const d = +l.dataset.depth; l.style.transform = `translate3d(${-x * d}px,${-y * d}px,0) scale(1.06)`; });
    });
  });
})();
