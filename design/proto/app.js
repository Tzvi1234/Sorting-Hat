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
      langShort: 'EN', q: (n) => `שאלה ${n}`, thinking: '״קשה... מאוד קשה...״', share: 'לשתף את התוצאה',
      voices: ['״מעניין... מאוד מעניין...״', '״אני רואה הרבה אומץ... וגם ראש לא רע...״', '״הממ... איפה לשים אותך...״', '״אל תמהר. אני מקשיב.״', '״אה, זה מסבך את העניין...״'],
      near: (h) => `כמעט ${h}. המצנפת התלבטה.`, hatstall: (a, b) => `המצנפת התלבטה ארוכות בין ${a} ל${b}.` },
    en: { title: 'The Sorting Hat', sub: 'מצנפת המיון', lede: 'Take a seat on the stool. The Hat is already listening.', start: 'Put on the Hat', by: 'Built by', credits: 'Credits and privacy',
      langShort: 'עב', q: (n) => `Question ${n}`, thinking: '“Difficult... very difficult...”', share: 'Share my house',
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
  const addAnswer = (score, w) => score.map((s, i) => s + Math.log(w[i] * 4)); // log-odds against an even split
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
      q.a.forEach((ans, k) => { const pp = post(addAnswer(state.score, ans.w)); const [x, y] = top2(pp); gain += (pa[k] / z) * (x[0] - y[0]); });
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
  const gold = (a) => `rgba(255,${200 + Math.random() * 40 | 0},${120 + Math.random() * 60 | 0},${a})`;
  function spark(x, y, o = {}) {
    parts.push({ x, y, vx: o.vx ?? (Math.random() - 0.5) * 1.2, vy: o.vy ?? (Math.random() - 0.5) * 1.2 - 0.3, life: 0, max: o.max ?? 40 + Math.random() * 30,
      r: o.r ?? Math.random() * 2 + 0.6, g: o.g ?? 0.02, c: o.c, star: o.star ?? Math.random() < 0.18 });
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
  (function loop() {
    ctx.clearRect(0, 0, W, Hh); ctx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => p.life < p.max);
    for (const p of parts) {
      p.life++; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.985; p.vy *= 0.985;
      const a = Math.sin((1 - p.life / p.max) * Math.PI / 2);
      ctx.fillStyle = p.c ? p.c.replace('A', a) : gold(a);
      if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life / 10); const s = p.r * 3; ctx.fillRect(-s, -0.6, s * 2, 1.2); ctx.fillRect(-0.6, -s, 1.2, s * 2); ctx.restore(); }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(loop);
  })();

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
    $('#count').innerHTML = Array.from({ length: MIN_Q }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
    $('#qnum').textContent = t('q', n);
    $('#voice').textContent = T[lang].voices[(n - 1) % T[lang].voices.length];
    const words = q[lang].split(' ');
    $('#qText').innerHTML = words.map((w, i) => `<span class="w" style="animation-delay:${quiet ? 0 : i * 55}ms">${w}</span>`).join(' ');
    const base = quiet ? 0 : words.length * 55 + 150;
    $('#ans').innerHTML = state.order.map((ai, i) => `<li><button style="animation-delay:${base + i * 90}ms" data-i="${ai}">${q.a[ai][lang]}</button></li>`).join('');
    $('#sQuiz').classList.remove('leave');
  }
  $('#ans').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || state.lock) return;
    state.lock = true; b.classList.add('pick'); sfx('twinkle');
    const r = b.getBoundingClientRect(), ar = app.getBoundingClientRect();
    burst(r.left - ar.left + r.width / 2, r.top - ar.top + r.height / 2, 46);
    const ans = state.q.a[+b.dataset.i]; state.score = addAnswer(state.score, ans.w); state.asked.push(state.q.id);
    await wait(420); $('#sQuiz').classList.add('leave'); await wait(520);
    state.lock = false; ask();
  });
  async function decide() {
    state.q = null; const res = finish(); state.result = res;
    show('#sThink'); sfx('think', true);
    // the four sigils circle the orb while the numbers settle on the answer
    const orbit = $('#orbit'); orbit.querySelectorAll('.sig').forEach((n) => n.remove());
    const sigs = H.map((h, i) => { const d = document.createElement('div'); d.className = 'sig'; d.innerHTML = `<img src="../img/parts/sigil-${h.key}.png" alt=""><b>25%</b>`; orbit.append(d); return d; });
    const t0 = performance.now(), dur = still ? 1 : 3200;
    await new Promise((done) => {
      (function spin(now) {
        const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
        sigs.forEach((s, i) => {
          const ang = (i / 4) * Math.PI * 2 + e * Math.PI * 4 - Math.PI / 2;
          s.style.transform = `translate(${Math.cos(ang) * 124}px,${Math.sin(ang) * 124}px)`;
          const shown = Math.round(25 + (res.pct[i] - 25) * e + (k < 1 ? (Math.random() - 0.5) * 14 * (1 - k) : 0));
          s.querySelector('b').textContent = Math.max(0, shown) + '%';
        });
        if (Math.random() < 0.5) spark(W / 2 + (Math.random() - 0.5) * 120, Hh / 2 + (Math.random() - 0.5) * 120, { r: Math.random() * 1.6 + 0.4, max: 40 });
        if (k < 1) requestAnimationFrame(spin); else done();
      })(t0);
    });
    // the winning sigil rises, the others fade, the Hat shouts
    sigs.forEach((s, i) => { if (i !== res.house) s.style.opacity = 0.15; else s.style.transform += ' scale(1.3)'; });
    await wait(700);
    stopLoop('think', .4);
    show('#sResult'); $('#sResult').classList.remove('in'); sfx('hat-shout');
    await playSeg('shout');
    renderResult(res);
  }
  function renderResult(res, quiet) {
    const h = H[res.house];
    $('#crest').src = h.crest; $('#crest').alt = h[lang];
    $('#house').textContent = h[lang];
    $('#vals').textContent = h.line[lang];
    $('#tally').innerHTML = res.order.map(([v, i], k) => `<li style="animation-delay:${900 + k * 120}ms"><img src="../img/parts/sigil-${H[i].key}.png" alt=""><span>${H[i][lang]}</span><span class="bar"><i style="background:${H[i].c}" data-w="${v}"></i></span><em>${v}%</em></li>`).join('');
    $('#near').textContent = res.close ? t('hatstall', h[lang], H[res.order[1][1]][lang]) : t('near', H[res.order[1][1]][lang]);
    $('#sResult').classList.add('in');
    setTimeout(() => $('#tally').querySelectorAll('.bar i').forEach((b) => (b.style.width = b.dataset.w + '%')), quiet ? 0 : 1100);
    if (!quiet) { sfx('reveal'); flash(W / 2, Hh * 0.3); embers(`rgba(${h.key === 'sly' ? '170,230,190' : h.key === 'rav' ? '170,190,255' : '255,200,120'},A)`); burst(W / 2, Hh * 0.28, 80); }
  }
  $('#btnStart').addEventListener('click', start);
  $('#btnAgain').addEventListener('click', () => { sfx('tap'); sfx('hall-amb', true); delete app.dataset.film; vHall.currentTime = 0; vHall.play(); show('#sIntro'); state.result = null; });
  $('#btnShare').addEventListener('click', async () => {
    const r = state.result; if (!r) return; const h = H[r.house];
    const text = lang === 'he' ? `המצנפת שיבצה אותי ל${h.he}! (${r.pct[r.house]}%)` : `The Sorting Hat put me in ${h.en}! (${r.pct[r.house]}%)`;
    if (navigator.share) navigator.share({ text, url: location.href }).catch(() => {}); else navigator.clipboard?.writeText(text + ' ' + location.href);
  });

  // demo hook for the recorded walkthrough
  window.__demo = { start, state, finish, nextQuestion };
  reset(); applyLang();
})();
