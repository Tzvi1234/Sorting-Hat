// Sorting Hat · prototype logic: language, adaptive sorting, the film, and the magic.
(() => {
  const $ = (s) => document.querySelector(s);
  const app = $('#app'), fx = $('#fx'), ctx = fx.getContext('2d');
  const vHall = $('#vHall'), clips = { wake: $('#vWake'), think: $('#vThink'), shout: $('#vShout') };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H = window.HOUSES, POOL = window.POOL;

  /* ---------- language: Hebrew in Israel, English elsewhere, switchable ---------- */
  const T = {
    he: { title: 'מצנפת המיון', sub: 'THE SORTING HAT', lede: 'שבו על השרפרף. המצנפת כבר מקשיבה.', start: 'לחבוש את המצנפת', by: 'נבנה ב־', credits: 'קרדיטים ופרטיות',
      langShort: 'EN', q: (n) => `שאלה ${n}`, thinking: '״קשה... מאוד קשה...״', share: 'לשתף את התוצאה', shared: 'התמונה נשמרה והקישור הועתק',
      voices: ['״מעניין... מאוד מעניין...״', '״אני רואה הרבה אומץ... וגם ראש לא רע...״', '״הממ... איפה לשים אותך...״', '״אל תמהר. אני מקשיב.״', '״אה, זה מסבך את העניין...״'],
      near: (h) => `כמעט ${h}. המצנפת התלבטה.`, hatstall: (a, b) => `המצנפת התלבטה ארוכות בין ${a} ל${b}.` },
    en: { title: 'The Sorting Hat', sub: 'מצנפת המיון', lede: 'Take a seat on the stool. The Hat is already listening.', start: 'Put on the Hat', by: 'Built by', credits: 'Credits and privacy',
      langShort: 'עב', q: (n) => `Question ${n}`, thinking: '“Difficult... very difficult...”', share: 'Share my house', shared: 'Image saved, link copied',
      voices: ['“Interesting... very interesting...”', '“Plenty of courage, I see... not a bad mind either...”', '“Hmm... where to put you...”', '“Take your time. I am listening.”', '“Ah, that complicates things...”'],
      near: (h) => `Almost ${h}. The Hat hesitated.`, hatstall: (a, b) => `The Hat hesitated long between ${a} and ${b}.` },
  };
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  let lang = new URLSearchParams(location.search).get('lang') || (/Jerusalem|Tel_Aviv/.test(tz) || /^he/.test(navigator.language) ? 'he' : 'en');
  const t = (k, ...a) => (typeof T[lang][k] === 'function' ? T[lang][k](...a) : T[lang][k]);
  function applyLang() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach((el) => { const v = T[lang][el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
    $('#btnLang').setAttribute('aria-label', lang === 'he' ? 'English' : 'עברית');
    document.title = t('title');
  }
  $('#btnLang').addEventListener('click', () => { lang = lang === 'he' ? 'en' : 'he'; applyLang(); if (state.q) renderQuestion(state.q, true); if (state.result) renderResult(state.result, true); });

  /* ---------- sound: off until asked. Every effect is ours (design/audio/src/synth.py); the Hat's voice and the hall come from our films ---------- */
  const SFX = ['spell', 'twinkle', 'think', 'reveal', 'tap', 'hat-wake', 'hat-shout', 'hall-amb'];
  const VOL = { spell: .8, twinkle: .45, think: .5, reveal: .9, tap: .35, 'hat-wake': 1, 'hat-shout': 1, 'hall-amb': .55 };
  let sound = false, ac, bufs = {}, loops = {};
  window.__events = [];
  async function initAudio() {
    if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
    await Promise.all(SFX.map(async (n) => { try { bufs[n] = await ac.decodeAudioData(await (await fetch(`../audio/${n}.mp3`)).arrayBuffer()); } catch {} }));
  }
  function sfx(name, loop) {
    window.__events.push({ name, loop: !!loop, t: performance.timeOrigin + performance.now() });
    if (!sound || !ac || !bufs[name]) return;
    const src = ac.createBufferSource(), g = ac.createGain(); src.buffer = bufs[name]; src.loop = !!loop; g.gain.value = VOL[name];
    src.connect(g).connect(ac.destination); src.start();
    if (loop) { stopLoop(name); loops[name] = { src, g }; }
  }
  function stopLoop(name, fade = 0.6) {
    window.__events.push({ name, stop: true, t: performance.timeOrigin + performance.now() });
    const l = loops[name]; if (!l) return; delete loops[name];
    l.g.gain.setTargetAtTime(0, ac.currentTime, fade / 3); l.src.stop(ac.currentTime + fade);
  }
  $('#btnSound').addEventListener('click', async () => {
    sound = !sound; $('#imgSound').src = `../img/parts/ic-${sound ? 'sound' : 'mute'}.png`; $('#btnSound').setAttribute('aria-pressed', sound);
    if (sound) { await initAudio(); ac.resume(); if (app.dataset.screen === 'intro' && !app.dataset.film) sfx('hall-amb', true); }
    else Object.keys(loops).forEach((n) => stopLoop(n, .2));
  });

  /* ---------- the adaptive sorting engine ---------- */
  const MIN_Q = 10, MAX_Q = 15;
  const state = {};
  function reset() { Object.assign(state, { score: [0, 0, 0, 0], asked: [], q: null, result: null }); }
  const post = (score, temp = 1) => { const m = Math.max(...score); const e = score.map((s) => Math.exp((s - m) * temp)); const z = e.reduce((a, b) => a + b); return e.map((x) => x / z); };
  // each question is centred on its own answers, so a random clicker lands evenly across the four houses
  const centre = (q) => (q._c ??= [0, 1, 2, 3].map((i) => q.a.reduce((t, a) => t + Math.log(a.w[i]), 0) / q.a.length));
  const addAnswer = (score, q, w) => { const m = centre(q); return score.map((s, i) => s + Math.log(w[i]) - m[i]); };
  const top2 = (p) => { const o = p.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]); return [o[0], o[1]]; };
  function nextQuestion() {
    const n = state.asked.length, p = post(state.score), [a, b] = top2(p);
    const decided = a[0] >= 0.6 && a[0] - b[0] >= 0.2;
    if (n >= MAX_Q || (n >= MIN_Q && decided)) {
      // close call at the end: ask where they hope to be, as the Hat does in the books
      if (a[0] - b[0] < 0.08 && !state.asked.includes('choice')) return POOL.find((q) => q.tiebreak);
      return null;
    }
    const open = POOL.filter((q) => !q.tiebreak && !state.asked.includes(q.id));
    if (!open.length) return null;
    // expected separation between the two leading houses after this question
    const rated = open.map((q) => {
      let gain = 0;
      const pa = q.a.map((ans) => ans.w.reduce((s, w, i) => s + w * p[i], 0)); const z = pa.reduce((x, y) => x + y);
      q.a.forEach((ans, k) => { const pp = post(addAnswer(state.score, q, ans.w)); const [x, y] = top2(pp); gain += (pa[k] / z) * (x[0] - y[0]); });
      return [gain, q];
    }).sort((x, y) => y[0] - x[0]);
    return rated[Math.floor(Math.random() * Math.min(3, rated.length))][1]; // a little chance, so every sorting feels different
  }
  function finish() {
    const p = post(state.score, 0.3); // tempered so the percentages read as a person, not a verdict
    let pct = p.map((v) => Math.round(v * 100)); const diff = 100 - pct.reduce((a, b) => a + b); pct[pct.indexOf(Math.max(...pct))] += diff;
    const order = pct.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    return { pct, order, house: order[0][1], second: order[0][1] === order[1][1] ? null : order[1][1], close: order[0][0] - order[1][0] <= 4 };
  }

  /* ---------- particles: sparks, bursts, the spell beam, embers ---------- */
  let W = 0, Hh = 0, dpr = Math.min(devicePixelRatio || 1, 2), parts = [];
  function size() { const r = app.getBoundingClientRect(); W = r.width; Hh = r.height; fx.width = W * dpr; fx.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  size(); addEventListener('resize', size);
  // each spark is a pre-rendered glow (bright core, soft halo), tinted once and cached
  const GOLDS = ['255,214,140', '255,226,170', '255,200,120', '255,236,196'];
  const sprites = {};
  function sprite(rgb) {
    if (sprites[rgb]) return sprites[rgb];
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, `rgba(${rgb},1)`); r.addColorStop(0.35, `rgba(${rgb},.35)`); r.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return (sprites[rgb] = c);
  }
  function spark(x, y, o = {}) {
    if (parts.length > 1400) return;
    const rgb = o.c ? o.c.replace(/rgba\(|,A\)/g, '') : GOLDS[Math.random() * 4 | 0];
    parts.push({ x, y, vx: o.vx ?? (Math.random() - 0.5) * 1.2, vy: o.vy ?? (Math.random() - 0.5) * 1.2 - 0.3, life: 0, max: o.max ?? 40 + Math.random() * 30,
      r: o.r ?? Math.random() * 2 + 0.6, g: o.g ?? 0.02, rgb, star: o.star ?? Math.random() < 0.18, tw: Math.random() * 6 });
  }
  function burst(x, y, n = 40, c) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = Math.random() * 4 + 1; spark(x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, max: 50 + Math.random() * 40, r: Math.random() * 2.4 + 0.8, c }); } }
  function embers(c, n = 90) { for (let i = 0; i < n; i++) spark(Math.random() * W, Hh + 10, { vx: (Math.random() - 0.5) * 0.6, vy: -Math.random() * 2.4 - 0.8, max: 140 + Math.random() * 80, r: Math.random() * 2.2 + 0.6, g: -0.004, c }); }
  function beam(x0, y0, x1, y1, ms = 700) {
    return new Promise((res) => {
      const t0 = performance.now(), cx = (x0 + x1) / 2 + (y1 - y0) * 0.25, cy = (y0 + y1) / 2 - Math.abs(x1 - x0) * 0.35;
      (function step(now) {
        const k = Math.min(1, (now - t0) / ms);
        for (let j = 0; j < 6; j++) {
          const u = Math.max(0, k - j * 0.012), x = (1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * y1;
          spark(x, y, { vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, max: 30 + Math.random() * 20, r: Math.random() * 2.6 + 1 });
        }
        if (k < 1) requestAnimationFrame(step); else res();
      })(t0);
    });
  }
  // stepped by real time, so motion is the same on 60 Hz and 120 Hz screens
  let last = performance.now();
  (function loop(now) {
    const k = Math.min(3, (now - last) / (1000 / 60)) || 1; last = now;
    ctx.clearRect(0, 0, W, Hh); ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => p.life < p.max);
    const damp = Math.pow(0.985, k);
    for (const p of parts) {
      p.life += k; p.x += p.vx * k; p.y += p.vy * k; p.vy += p.g * k; p.vx *= damp; p.vy *= damp;
      const t = p.life / p.max, a = Math.min(1, t * 8) * (1 - t * t) * (0.75 + 0.25 * Math.sin(p.life * 0.4 + p.tw));
      const s = p.r * 7; ctx.globalAlpha = a; ctx.drawImage(sprite(p.rgb), p.x - s / 2, p.y - s / 2, s, s);
      if (p.star) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life / 14); ctx.fillStyle = `rgba(255,246,220,${a})`;
        const l = p.r * 4; ctx.fillRect(-l, -0.5, l * 2, 1); ctx.fillRect(-0.5, -l, 1, l * 2); ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })(last);

  /* ---------- the wand: follows the pointer on a computer, sparkles behind it ---------- */
  const wand = $('#wand'); let tip = { x: W / 2, y: Hh / 2 };
  const fine = matchMedia('(pointer: fine)').matches;
  if (fine) app.classList.add('has-wand');
  function placeWand(x, y) { tip = { x, y }; wand.style.transform = `translate(${x - 0.97 * 72}px,${y - 0.012 * 108}px)`; }
  app.addEventListener('pointermove', (e) => {
    const r = app.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    if (fine) placeWand(x, y);
    if (!still && Math.random() < 0.7) spark(x, y, { vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.6, max: 30, r: Math.random() * 1.6 + 0.4 });
  });
  app.addEventListener('pointerdown', (e) => {
    const r = app.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    wand.classList.remove('flick'); void wand.offsetWidth; wand.classList.add('flick');
    if (!still) burst(x, y, 18);
  });
  placeWand(W * 0.7, Hh * 0.6);

  /* ---------- the film ---------- */
  // the hat film is cut in three: wake (once), think (seamless loop), shout (once, holds the last frame)
  function playSeg(name) {
    const v = clips[name]; v.currentTime = 0; app.dataset.film = name;
    Object.entries(clips).forEach(([k, c]) => { if (k !== name) setTimeout(() => c.pause(), 500); });
    v.play().catch(() => {});
    if (v.loop) return Promise.resolve();
    return new Promise((res) => { v.onended = res; setTimeout(res, (v.duration || 3) * 1000 + 400); });
  }
  // where the hat sits in the hall film, in app pixels (object-fit: cover math)
  function hatInHall() {
    const vw = vHall.videoWidth || 720, vh = vHall.videoHeight || 1280, k = Math.max(W / vw, Hh / vh);
    return { x: (W - vw * k) / 2 + 0.17 * vw * k, y: (Hh - vh * k) / 2 + 0.71 * vh * k };
  }
  const flash = (x, y) => { const f = $('#flash'); f.style.setProperty('--x', x + 'px'); f.style.setProperty('--y', y + 'px'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  function show(id) {
    ['#sIntro', '#sQuiz', '#sThink', '#sResult'].forEach((s) => ($(s).hidden = s !== id));
    app.dataset.screen = { '#sIntro': 'intro', '#sQuiz': 'quiz', '#sThink': 'think', '#sResult': 'result' }[id];
  }

  /* ---------- the share card: 1080 x 1350, drawn from the result ---------- */
  const SHARE_URL = 'https://htz-studios.com/sorting-hat';
  const RAY = { gry: '#E0623A', huf: '#E8B93A', rav: '#6F8FE0', sly: '#4FB07A' };
  const img = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  async function makeCard(res) {
    try {
      const h = H[res.house], Wc = 1080, Hc = 1350, c = document.createElement('canvas'); c.width = Wc; c.height = Hc; const g = c.getContext('2d');
      const [bg, crest, logo, ...sig] = await Promise.all([img('../img/hall.jpg'), img(h.crest), img('../directions/assets/htz-logo-white.svg'), ...H.map((x) => img(`../img/parts/sigil-${x.key}.png`))]);
      await Promise.all(['400 120px "Sorting Hat Display"', '400 48px "Sorting Hat Display"', 'italic 40px "Bona Nova"', '700 40px "Frank Ruhl Libre"'].map((f) => document.fonts.load(f).catch(() => {})));
      g.fillStyle = '#0d0905'; g.fillRect(0, 0, Wc, Hc);
      if (bg) { const k = Math.max(Wc / bg.width, Hc / bg.height); g.globalAlpha = 0.55; g.drawImage(bg, (Wc - bg.width * k) / 2, (Hc - bg.height * k) / 2, bg.width * k, bg.height * k); g.globalAlpha = 1; }
      let gr = g.createLinearGradient(0, 0, 0, Hc); gr.addColorStop(0, 'rgba(10,6,3,.55)'); gr.addColorStop(0.45, 'rgba(10,6,3,.35)'); gr.addColorStop(1, 'rgba(10,6,3,.92)'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
      gr = g.createRadialGradient(Wc / 2, 380, 0, Wc / 2, 380, 420); gr.addColorStop(0, RAY[h.key] + '88'); gr.addColorStop(1, RAY[h.key] + '00'); g.fillStyle = gr; g.fillRect(0, 0, Wc, 900);
      // brass frame
      g.strokeStyle = 'rgba(226,192,122,.55)'; g.lineWidth = 3; g.strokeRect(36, 36, Wc - 72, Hc - 72); g.strokeStyle = 'rgba(226,192,122,.22)'; g.lineWidth = 1.5; g.strokeRect(50, 50, Wc - 100, Hc - 100);
      const he = lang === 'he'; g.direction = he ? 'rtl' : 'ltr'; g.textAlign = 'center';
      const goldText = (y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#FFF1CC'); q.addColorStop(0.45, '#E2C07A'); q.addColorStop(0.8, '#B98C45'); q.addColorStop(1, '#E9CF8E'); return q; };
      g.font = '400 48px "Sorting Hat Display", serif'; g.fillStyle = '#CDBB98'; g.fillText(t('title'), Wc / 2, 130);
      if (crest) { const ch = 420, cw = crest.width * ch / crest.height; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.drawImage(crest, (Wc - cw) / 2, 175, cw, ch); g.shadowColor = 'transparent'; }
      g.font = '400 124px "Sorting Hat Display", serif'; g.fillStyle = goldText(620, 740); g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 18; g.shadowOffsetY = 4;
      g.fillText(h[lang], Wc / 2, 735); g.shadowColor = 'transparent';
      g.font = 'italic 40px "Bona Nova", "Frank Ruhl Libre", serif'; g.fillStyle = '#CDBB98'; g.fillText(h.line[lang], Wc / 2, 805);
      // the four houses, as on the result screen
      res.order.forEach(([v, i], n) => {
        const y = 880 + n * 82, x0 = 150, x1 = Wc - 150, barL = 400, barR = x1 - 120;
        g.strokeStyle = 'rgba(226,192,122,.2)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y - 38); g.lineTo(x1, y - 38); g.stroke();
        const L = (x) => (he ? Wc - x : x);
        if (sig[i]) g.drawImage(sig[i], L(x0) - (he ? 52 : 0), y - 26, 52, 52);
        g.textAlign = he ? 'right' : 'left'; g.font = '700 34px "Frank Ruhl Libre", "Bona Nova", serif'; g.fillStyle = '#F3E7CC'; g.fillText(H[i][lang], L(x0 + 70), y + 12);
        g.fillStyle = 'rgba(226,192,122,.14)'; const bx = he ? Wc - barR : barL; g.fillRect(bx, y - 5, barR - barL, 10);
        g.fillStyle = H[i].c; const bw = (barR - barL) * v / 100; g.fillRect(he ? Wc - barL - bw : barL, y - 5, bw, 10);
        g.textAlign = he ? 'left' : 'right'; g.direction = 'ltr'; g.font = '400 40px "Sorting Hat Display", serif'; g.fillStyle = '#F3E7CC'; g.fillText(v + '%', L(x1), y + 14); g.direction = he ? 'rtl' : 'ltr';
      });
      g.textAlign = 'center'; g.font = '400 40px "Sorting Hat Display", serif'; g.fillStyle = goldText(1220, 1260); g.direction = 'ltr';
      g.fillText('htz-studios.com/sorting-hat', Wc / 2, 1250);
      if (logo) { const lh = 26, lw = (logo.width || 200) * lh / (logo.height || 40); g.globalAlpha = 0.7; g.drawImage(logo, (Wc - lw) / 2, 1278, lw, lh); g.globalAlpha = 1; }
      return await new Promise((ok) => c.toBlob(ok, 'image/png'));
    } catch { return null; }
  }

  /* ---------- flow ---------- */
  async function start() {
    reset();
    const h = hatInHall();
    $('#sIntro').style.transition = 'opacity 500ms'; $('#sIntro').style.opacity = 0;
    if (!fine) placeWand(W * 0.78, Hh * 0.62);
    app.classList.add('has-wand');
    sfx('spell');
    await beam(tip.x, tip.y, h.x, h.y, 750);
    burst(h.x, h.y, 70); flash(h.x, h.y);
    app.style.setProperty('--fx', (h.x / W) * 100 + '%'); app.style.setProperty('--fy', (h.y / Hh) * 100 + '%');
    app.dataset.dive = '';
    await wait(700);
    stopLoop('hall-amb', 1.2); sfx('hat-wake');
    await playSeg('wake');
    delete app.dataset.dive; if (!fine) app.classList.remove('has-wand');
    $('#sIntro').style.opacity = '';
    show('#sQuiz'); playSeg('think');
    ask();
  }
  function ask() {
    const q = nextQuestion();
    if (!q) return decide();
    // answers are shuffled every time, so position never hints at a house
    state.order = q.a.map((_, i) => i).sort(() => Math.random() - 0.5);
    state.q = q; renderQuestion(q);
  }
  function renderQuestion(q, quiet) {
    const n = state.asked.length + 1;
    $('#count').innerHTML = Array.from({ length: MIN_Q }, (_, i) => `<i class="${i < n ? 'on' : ''}${i === n - 1 && !quiet ? ' now' : ''}"></i>`).join('');
    $('#qnum').textContent = t('q', n);
    $('#voice').textContent = T[lang].voices[(n - 1) % T[lang].voices.length];
    const words = q[lang].split(' ');
    $('#qText').innerHTML = words.map((w, i) => `<span class="w" style="animation-delay:${quiet ? 0 : 80 + i * 45}ms">${w}</span>`).join(' ');
    const base = quiet ? 0 : Math.min(words.length * 45 + 160, 700);
    $('#ans').innerHTML = state.order.map((ai, i) => `<li><button style="animation-delay:${base + i * 60}ms" data-i="${ai}">${q.a[ai][lang]}</button></li>`).join('');
    $('#sQuiz').classList.remove('leave');
  }
  $('#ans').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || state.lock) return;
    state.lock = true; b.classList.add('pick'); sfx('twinkle');
    $('#ans').querySelectorAll('li').forEach((li) => { if (!li.contains(b)) li.classList.add('dim'); });
    const r = b.getBoundingClientRect(), ar = app.getBoundingClientRect();
    const bx = r.left - ar.left, by = r.top - ar.top + r.height / 2;
    burst(bx + r.width / 2, by, 34);
    for (let j = 0; j < 26; j++) spark(bx + Math.random() * r.width, by + (Math.random() - 0.5) * r.height * 0.6, { vx: (Math.random() - 0.5) * 0.4, vy: -Math.random() * 1.2 - 0.2, max: 50 + Math.random() * 30, r: Math.random() * 1.4 + 0.5 });
    const ans = state.q.a[+b.dataset.i]; state.score = addAnswer(state.score, state.q, ans.w); state.asked.push(state.q.id);
    await wait(480); $('#sQuiz').classList.add('leave'); await wait(380);
    state.lock = false; ask();
  });
  async function decide() {
    state.q = null; const res = finish(); state.result = res;
    show('#sThink'); sfx('think', true);
    // the four sigils circle the orb while the numbers settle on the answer
    const orbit = $('#orbit'); orbit.querySelectorAll('.sig').forEach((n) => n.remove());
    orbit.classList.remove('done');
    const sigs = H.map((h, i) => { const d = document.createElement('div'); d.className = 'sig free'; d.innerHTML = `<img src="../img/parts/sigil-${h.key}.png" alt=""><b>25%</b>`; orbit.append(d); return d; });
    const t0 = performance.now(), dur = still ? 1 : 3200; let lastTick = 0;
    await new Promise((done) => {
      (function spin(now) {
        const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
        const tick = now - lastTick > 90 || k === 1; if (tick) lastTick = now;
        sigs.forEach((s, i) => {
          const ang = (i / 4) * Math.PI * 2 + e * Math.PI * 4 - Math.PI / 2, rad = 124 * Math.min(1, 0.6 + k * 2.5), sc = Math.min(1, 0.7 + k * 1.5);
          s.style.transform = `translate(${Math.cos(ang) * rad}px,${Math.sin(ang) * rad}px) scale(${sc})`;
          s.style.opacity = Math.min(1, k * 6);
          if (tick) { const shown = Math.round(25 + (res.pct[i] - 25) * e + (k < 1 ? (Math.random() - 0.5) * 12 * (1 - k) : 0)); s.querySelector('b').textContent = Math.max(0, shown) + '%'; }
        });
        if (Math.random() < 0.5) spark(W / 2 + (Math.random() - 0.5) * 120, Hh / 2 + (Math.random() - 0.5) * 120, { r: Math.random() * 1.6 + 0.4, max: 40 });
        if (k < 1) requestAnimationFrame(spin); else done();
      })(t0);
    });
    // the winning sigil rises, the others fade, the Hat shouts
    void orbit.offsetWidth; sigs.forEach((s) => s.classList.remove('free')); orbit.classList.add('done');
    sigs.forEach((s, i) => {
      if (i === res.house) { s.classList.add('win'); s.style.transform = 'translate(0,0) scale(1.5)'; }
      else { s.style.opacity = 0; s.style.transform += ' scale(.6)'; }
    });
    await wait(500); burst(W / 2, Hh / 2 - 20, 40);
    await wait(600);
    stopLoop('think', .4);
    show('#sResult'); $('#sResult').classList.remove('in'); sfx('hat-shout');
    await playSeg('shout');
    renderResult(res);
  }
  function renderResult(res, quiet) {
    const h = H[res.house];
    $('#crest').src = h.crest; $('#crest').alt = h[lang]; $('#sResult').style.setProperty('--hc', RAY[h.key]);
    $('#house').textContent = h[lang];
    $('#vals').textContent = h.line[lang];
    $('#tally').innerHTML = res.order.map(([v, i], k) => `<li style="animation-delay:${900 + k * 120}ms"><img src="../img/parts/sigil-${H[i].key}.png" alt=""><span>${H[i][lang]}</span><span class="bar"><i style="background:${H[i].c}" data-w="${v}"></i></span><em data-v="${v}">${quiet ? v : 0}%</em></li>`).join('');
    $('#near').textContent = res.close ? t('hatstall', h[lang], H[res.order[1][1]][lang]) : t('near', H[res.order[1][1]][lang]);
    $('#sResult').classList.add('in');
    setTimeout(() => {
      $('#tally').querySelectorAll('.bar i').forEach((b) => (b.style.transform = `scaleX(${b.dataset.w / 100})`));
      if (quiet) return;
      const ems = [...$('#tally').querySelectorAll('em')], t0 = performance.now();
      (function count(now) { const k = Math.min(1, (now - t0) / 1400), e = 1 - (1 - k) ** 4; ems.forEach((m) => (m.textContent = Math.round(m.dataset.v * e) + '%')); if (k < 1) requestAnimationFrame(count); })(t0);
    }, quiet ? 0 : 1100);
    state.card = makeCard(res);
    if (!quiet) { sfx('reveal'); flash(W / 2, Hh * 0.3); embers(`rgba(${h.key === 'sly' ? '170,230,190' : h.key === 'rav' ? '170,190,255' : '255,200,120'},A)`); burst(W / 2, Hh * 0.28, 80); }
  }
  $('#btnStart').addEventListener('click', start);
  $('#btnAgain').addEventListener('click', () => { sfx('tap'); sfx('hall-amb', true); delete app.dataset.film; vHall.currentTime = 0; vHall.play(); show('#sIntro'); state.result = null; });
  $('#btnShare').addEventListener('click', async () => {
    const r = state.result; if (!r) return; const h = H[r.house]; sfx('tap');
    const url = SHARE_URL;
    const text = lang === 'he' ? `המצנפת שיבצה אותי ל${h.he} (${r.pct[r.house]}%). ואתם? ${url}` : `The Sorting Hat put me in ${h.en} (${r.pct[r.house]}%). Where would it put you? ${url}`;
    const blob = await state.card;
    const file = blob && new File([blob], `sorting-hat-${h.key}.png`, { type: 'image/png' });
    try {
      if (file && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text, title: t('title') });
      if (navigator.share) return await navigator.share({ text, url });
    } catch (e) { if (e.name === 'AbortError') return; }
    // a computer without a share sheet: save the image and copy the text with the link
    if (blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    try { await navigator.clipboard.writeText(text); } catch {}
    toast(t('shared'));
  });
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2600); }

  // demo hook for the recorded walkthrough
  window.__demo = { start, state, finish, nextQuestion };
  reset(); applyLang();
})();
