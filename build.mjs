// Packages the prototype in design/proto as a static site served at /sorting-hat (htz-studios.com/sorting-hat).
// Paths become absolute, so the page works with or without a trailing slash, and only the files the app uses are copied.
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
const BASE = '/sorting-hat', OUT = 'dist' + BASE, D = 'design';
rmSync('dist', { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const fix = (s) => s.replaceAll('../img/', `${BASE}/img/`).replaceAll('../video/', `${BASE}/video/`).replaceAll('../audio/', `${BASE}/audio/`)
  .replaceAll('../directions/assets/', `${BASE}/assets/`).replaceAll('url(fonts/', `url(${BASE}/fonts/`).replaceAll('href="fonts/', `href="${BASE}/fonts/`)
  .replaceAll('href="app.css"', `href="${BASE}/app.css"`).replaceAll('src="questions.js"', `src="${BASE}/questions.js"`).replaceAll('src="app.js"', `src="${BASE}/app.js"`).replaceAll('src="style.js"', `src="${BASE}/style.js"`)
  .replaceAll('href="credits.html"', `href="${BASE}/credits"`);
for (const f of ['index.html', 'credits.html', 'app.css', 'app.js', 'questions.js']) writeFileSync(`${OUT}/${f}`, fix(readFileSync(`${D}/proto/${f}`, 'utf8')));
cpSync(`${D}/proto/fonts`, `${OUT}/fonts`, { recursive: true });
mkdirSync(`${OUT}/img/parts`, { recursive: true }); mkdirSync(`${OUT}/video`); mkdirSync(`${OUT}/assets`);
for (const f of ['sigil-gry', 'sigil-huf', 'sigil-rav', 'sigil-sly', 'ic-globe', 'ic-restart']) cpSync(`${D}/img/parts/${f}.png`, `${OUT}/img/parts/${f}.png`);
for (const f of readdirSync(`${D}/img/v2`)) if (f.endsWith('.webp') && f !== 'panel.webp') cpSync(`${D}/img/v2/${f}`, `${OUT}/img/v2/${f}`);
cpSync(`${D}/img/hall.jpg`, `${OUT}/img/hall.jpg`); cpSync(`${D}/img/share.jpg`, `${OUT}/img/share.jpg`);
// v2 films only: the web cuts, never the sources
for (const v of ['intro-hat', 'hall-bg', 'dive', 'dust', 'swirl', 'reveal', 'reveal-hold']) cpSync(`${D}/video/v2/${v}.mp4`, `${OUT}/video/v2/${v}.mp4`);
cpSync(`${D}/directions/assets/htz-logo-white.svg`, `${OUT}/assets/htz-logo-white.svg`);
console.log('built', OUT);
