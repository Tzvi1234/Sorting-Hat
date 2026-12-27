// Sorting Hat · v2: language, adaptive sorting, the films, and the motion. No canvas effects, no sound:
// every effect is real footage (design/video/v2), every curve is the studio's (--ease, --io, --pop).
(() => {
  const $ = (s) => document.querySelector(s);
  const app = $('#app');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H = window.HOUSES, POOL = window.POOL;
  const V = { intro: $('#vIntro'), hall: $('#vHall'), dive: $('#vDive'), swirl: $('#vSwirl'), reveal: $('#vReveal'), hold: $('#vHold') };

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

  /* ---------- the films ---------- */
  const play = (v) => { v.play().catch(() => {}); };
  function setBg(name) {
    ['intro', 'hall'].forEach((k) => {
      const v = V[k], on = k === name; v.classList.toggle('on', on);
      if (on) play(v); else setTimeout(() => { if (!v.classList.contains('on')) v.pause(); }, 1100);
    });
  }
  // resolves when a film reaches a moment, or after a safety timeout
  const until = (v, sec, max) => new Promise((ok) => {
    const t0 = performance.now();
    (function look() { if (v.currentTime >= sec || v.ended || performance.now() - t0 > max) return ok(); requestAnimationFrame(look); })();
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));

  /* ---------- motion helpers ---------- */
  // everything arrives once: data-in with its order; restarting means taking it off and putting it back
  function arrive(el, i, base = 0) {
    el.removeAttribute('data-in'); void el.offsetWidth;
    el.style.setProperty('--i', i); el.style.setProperty('--base', base + 'ms'); el.setAttribute('data-in', '');
  }
  function show(id) {
    ['#sIntro', '#sQuiz', '#sThink', '#sResult'].forEach((s) => ($(s).hidden = s !== id));
    app.dataset.screen = { '#sIntro': 'intro', '#sQuiz': 'quiz', '#sThink': 'think', '#sResult': 'result' }[id];
  }
  // once something has arrived it lets go of the animation, so later transitions (stepping back, leaving) run smoothly
  app.addEventListener('animationend', (e) => { if (e.animationName === 'in' && e.target.hasAttribute('data-in') && !e.target.classList.contains('lamp')) e.target.removeAttribute('data-in'); });
  function introIn() {
    ['.intro .sub', '.intro h1', '.intro .rule', '.intro .lede', '#btnStart', '.intro .by', '.intro .credits'].forEach((s, i) => arrive($(s), i, 250));
  }

  /* ---------- flow ---------- */
  let busy = false;
  async function start() {
    if (busy) return; busy = true;
    reset();
    $('#sIntro').classList.add('out');
    if (!still) {
      // the camera flies into the Hat; the questions are already waiting in the smoke
      app.dataset.diving = ''; V.dive.currentTime = 0; play(V.dive); V.dive.classList.add('on');
      await until(V.dive, 5.3, 6500);
    }
    setBg('hall'); show('#sQuiz'); ask();
    V.dive.classList.remove('on'); delete app.dataset.diving;
    setTimeout(() => { V.dive.pause(); $('#sIntro').classList.remove('out'); }, 900);
    busy = false;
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
    $('#voice').textContent = T[lang].voices[(n - 1) % T[lang].voices.length];
    $('#qText').textContent = q[lang];
    $('#ans').className = 'ans';
    $('#ans').innerHTML = state.order.map((ai) => `<li><button data-i="${ai}"><span>${q.a[ai][lang]}</span></button></li>`).join('');
    if (quiet) return;
    arrive($('#voice'), 0); arrive($('#qText'), 1); arrive($('#card .rule'), 2);
    $('#ans').querySelectorAll('button').forEach((b, i) => arrive(b, 3 + i));
  }
  $('#ans').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || state.lock) return;
    state.lock = true;
    // gold pours from the diamond, the other answers step back, then the card leaves upward
    b.classList.add('pick'); $('#ans').classList.add('chosen');
    const ans = state.q.a[+b.dataset.i]; state.score = addAnswer(state.score, state.q, ans.w); state.asked.push(state.q.id);
    await wait(600); $('#card').classList.add('leave'); await wait(360);
    $('#card').classList.remove('leave'); state.lock = false; ask();
  });
  async function decide() {
    state.q = null; const res = finish(); state.result = res;
    show('#sThink'); arrive($('#sThink .voice'), 0); arrive($('#orbit'), 1);
    V.swirl.currentTime = 0; play(V.swirl);
    // the four sigils circle the swirl while the numbers settle on the answer
    const orbit = $('#orbit'); orbit.classList.remove('done'); orbit.querySelectorAll('.sig').forEach((n) => n.remove());
    const sigs = H.map((h) => { const d = document.createElement('div'); d.className = 'sig free'; d.innerHTML = `<img src="../img/parts/sigil-${h.key}.png" alt=""><b>25%</b>`; orbit.append(d); return d; });
    const t0 = performance.now(), dur = still ? 1 : 3400; let lastTick = 0;
    await new Promise((done) => {
      (function spin(now) {
        const k = Math.min(1, (now - t0) / dur), e = 1 - (1 - k) ** 3;
        const tick = now - lastTick > 110 || k === 1; if (tick) lastTick = now;
        sigs.forEach((s, i) => {
          const ang = (i / 4) * Math.PI * 2 + e * Math.PI * 3 - Math.PI / 2, rad = 128 * Math.min(1, 0.55 + k * 2.2), sc = Math.min(1, 0.75 + k * 1.2);
          s.style.transform = `translate(${Math.cos(ang) * rad}px,${Math.sin(ang) * rad}px) scale(${sc})`;
          s.style.opacity = Math.min(1, k * 5);
          if (tick) { const shown = Math.round(25 + (res.pct[i] - 25) * e + (k < 1 ? (Math.random() - 0.5) * 10 * (1 - k) : 0)); s.querySelector('b').textContent = Math.max(0, shown) + '%'; }
        });
        if (k < 1) requestAnimationFrame(spin); else done();
      })(t0);
    });
    // the winner travels to the centre, the others fall away
    void orbit.offsetWidth; sigs.forEach((s) => s.classList.remove('free')); orbit.classList.add('done');
    sigs.forEach((s, i) => {
      if (i === res.house) s.style.transform = 'translate(0,0) scale(1.45)';
      else { s.style.opacity = 0; s.style.transform += ' scale(.7)'; }
    });
    await wait(1300);
    V.swirl.pause();
    show('#sResult'); renderResult(res);
  }
  function renderResult(res, quiet) {
    const h = H[res.house], R = $('#sResult');
    $('#crest').src = h.crest; $('#crest').alt = h[lang];
    $('#house').textContent = h[lang];
    $('#vals').textContent = h.line[lang];
    $('#tally').innerHTML = res.order.map(([v, i], k) => `<li style="--i:${3 + k}"><img src="../img/parts/sigil-${H[i].key}.png" alt=""><span>${H[i][lang]}</span><span class="bar"><i style="background:linear-gradient(180deg,${H[i].c},color-mix(in srgb,${H[i].c} 70%,#000))" data-w="${v}"></i></span><em data-v="${v}">${quiet ? v : 0}%</em></li>`).join('');
    $('#near').textContent = res.close ? t('hatstall', h[lang], H[res.order[1][1]][lang]) : t('near', H[res.order[1][1]][lang]);
    [['#house', 0], ['#sResult .rule', 1], ['#vals', 2], ['#near', 7], ['#sResult .acts', 8]].forEach(([s, i]) => $(s).style.setProperty('--i', i));
    state.card = makeCard(res);
    const grow = () => $('#tally').querySelectorAll('.bar i').forEach((b) => (b.style.transform = `scaleX(${b.dataset.w / 100})`));
    if (quiet) { grow(); return; }
    // light bursts, the crest lands in it, the ring stays and turns
    R.classList.remove('in'); void R.offsetWidth; R.classList.add('in');
    V.hold.classList.remove('on'); V.hold.pause();
    V.reveal.currentTime = 0; V.reveal.classList.add('on'); play(V.reveal);
    V.reveal.onended = () => { V.hold.currentTime = 0; play(V.hold); V.hold.classList.add('on'); V.reveal.classList.remove('on'); };
    setTimeout(() => {
      grow();
      const ems = [...$('#tally').querySelectorAll('em')], t0 = performance.now();
      (function count(now) { const k = Math.min(1, (now - t0) / 1100), e = 1 - (1 - k) ** 4; ems.forEach((m) => (m.textContent = Math.round(m.dataset.v * e) + '%')); if (k < 1) requestAnimationFrame(count); })(t0);
    }, still ? 0 : 1900);
  }
  $('#btnStart').addEventListener('click', start);
  $('#btnAgain').addEventListener('click', () => {
    state.result = null; V.hold.pause(); V.reveal.pause(); V.hold.classList.remove('on'); V.reveal.classList.remove('on');
    $('#sResult').classList.remove('in'); setBg('intro'); show('#sIntro'); introIn();
  });
  $('#btnLang').addEventListener('click', () => { lang = lang === 'he' ? 'en' : 'he'; applyLang(); if (state.q) renderQuestion(state.q, true); if (state.result) renderResult(state.result, true); });
  $('#btnShare').addEventListener('click', async () => {
    const r = state.result; if (!r) return; const h = H[r.house];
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
  reset(); applyLang(); introIn();
})();
