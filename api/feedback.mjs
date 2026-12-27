// Feedback from the Sorting Hat page, relayed by email through FormSubmit (free, no key).
// Nothing is stored here. The browser only ever talks to this same-origin endpoint.
const TO = 'office@htz-studios.com';
const ALLOWED = /^https:\/\/(htz-studios\.com|www\.htz-studios\.com|sorting-hat-htz(-[a-z0-9-]+)?\.vercel\.app)$/;
const recent = new Map(); // best-effort limit per instance: 5 notes per address per 10 minutes

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const origin = req.headers.origin || '';
  if (origin && !ALLOWED.test(origin)) return res.status(403).json({ ok: false });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  const now = Date.now(), hits = (recent.get(ip) || []).filter((t) => now - t < 600000);
  if (hits.length >= 5) return res.status(429).json({ ok: false });
  recent.set(ip, [...hits, now]);

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const note = typeof body?.note === 'string' ? body.note.trim() : '';
  if (body?.website) return res.status(200).json({ ok: true }); // a bot filled the hidden field
  if (!note || note.length > 800) return res.status(400).json({ ok: false });
  const clip = (v, n) => (typeof v === 'string' ? v.replace(/[\r\n]+/g, ' ').slice(0, n) : '');

  try {
    const r = await fetch(`https://formsubmit.co/ajax/${TO}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Referer: 'https://htz-studios.com/sorting-hat', Origin: 'https://htz-studios.com' },
      body: JSON.stringify({
        _subject: 'משוב על מצנפת המיון',
        _template: 'box',
        _captcha: 'false',
        message: note,
        language: clip(body.lang, 5),
        where: clip(body.where, 60),
      }),
    });
    const out = await r.json().catch(() => ({}));
    const ok = r.ok && String(out.success) === 'true';
    return res.status(ok ? 200 : 502).json({ ok });
  } catch {
    return res.status(502).json({ ok: false });
  }
}
