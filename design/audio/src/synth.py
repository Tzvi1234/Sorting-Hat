"""Procedural sound design for the prototype: every sound is synthesised here, no samples, no licences."""
import numpy as np, wave, subprocess, os
SR = 44100
rng = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), '..')

def t(sec): return np.arange(int(SR * sec)) / SR
def env(n, a, d, curve=4.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-4))
    return e
def lp(x, k):  # one-pole low-pass, k in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def bell(f, sec, decay=1.2, amp=1.0):
    x = t(sec); s = np.zeros_like(x)
    for ratio, a in [(1, 1), (2.76, .45), (5.4, .25), (8.93, .12)]:  # inharmonic partials of a small glass bell
        s += a * np.sin(2 * np.pi * f * ratio * x) * np.exp(-x * decay * ratio ** .6)
    return amp * s * np.minimum(1, x / .002)
def place(buf, snd, at):
    i = int(at * SR); j = min(len(buf), i + len(snd)); buf[i:j] += snd[:j - i]
def reverb(x, wet=.35, size=1.0):
    out = x.copy()
    for d, g in [(.029, .5), (.037, .45), (.041, .42), (.053, .38), (.071, .3), (.089, .25), (.113, .2)]:
        n = int(d * size * SR); y = np.zeros_like(x)
        for k in range(1, 7):
            if n * k < len(x): y[n * k:] += x[:-n * k] * g ** k
        out += wet * y / 3
    return out
def stereo(x, spread=.004):
    n = int(spread * SR); r = np.concatenate([np.zeros(n), x[:-n]]) if n else x
    return np.stack([x, r], 1)
def save(name, x, ogg_too=False):
    x = x / (np.max(np.abs(x)) + 1e-9) * .89
    if x.ndim == 1: x = stereo(x)
    wav = os.path.join(OUT, 'src', name + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-q:a', '3', os.path.join(OUT, name + '.mp3')], check=True)

PENT = [1318.5, 1568, 1760, 2093, 2349.3, 2637, 3136, 3520]  # E6 G6 A6 C7 D7 E7 G7 A7: a bright pentatonic for sparkle

# 1. spell: a rising whoosh that ends in a shower of glass bells
def spell():
    sec = 2.2; n = int(SR * sec); x = np.zeros(n)
    noise = rng.standard_normal(int(SR * .7)); k = np.linspace(.01, .35, len(noise))
    wh = np.empty_like(noise); acc = 0
    for i, v in enumerate(noise): acc += k[i] * (v - acc); wh[i] = acc
    wh *= np.sin(np.linspace(0, np.pi, len(wh))) ** 2
    place(x, wh * 1.6, 0)
    for i in range(26):
        place(x, bell(rng.choice(PENT) * rng.choice([1, 1, 2]), 1.4, decay=rng.uniform(2, 4), amp=rng.uniform(.15, .4)), .5 + i * .022 + rng.uniform(0, .02))
    return reverb(x, .5, 1.3)
# 2. twinkle: one tap of tiny bells (answer chosen)
def twinkle():
    x = np.zeros(int(SR * .9))
    for i, f in enumerate([2093, 2637, 3136]): place(x, bell(f, .8, decay=4, amp=.5 - i * .1), i * .045)
    return reverb(x, .4, .8)
# 3. think: four seconds of a humming orb, low drone and shimmer that swell (loops)
def think():
    sec = 4.0; x = t(sec)
    drone = sum(a * np.sin(2 * np.pi * f * x + 3 * np.sin(2 * np.pi * .3 * x)) for f, a in [(73.4, 1), (110, .6), (146.8, .35), (220.5, .15)])
    air = lp(rng.standard_normal(len(x)), .04) * 3 * (0.6 + .4 * np.sin(2 * np.pi * .5 * x))
    sh = np.zeros_like(x)
    for i in range(40): place(sh, bell(rng.choice(PENT), .9, decay=5, amp=rng.uniform(.03, .09)), rng.uniform(0, sec - .9))
    s = drone * .5 + air + sh
    fade = np.minimum(1, np.minimum(x / .4, (sec - x) / .4))  # seamless loop edges
    return reverb(s * fade, .4, 1.6)
# 4. reveal: a deep warm boom, a major chord blooming, and bells: the Hat has spoken
def reveal():
    sec = 4.5; x = t(sec); n = len(x); s = np.zeros(n)
    f = 55 * np.exp(-x * 3) + 38; boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.2)
    hit = lp(rng.standard_normal(n), .08) * np.exp(-x * 9) * 2
    chord = sum(np.sin(2 * np.pi * fr * x) * a for fr, a in [(261.6, 1), (329.6, .8), (392, .7), (523.3, .5), (659.3, .3)])
    chord *= np.minimum(1, x / .35) * np.exp(-np.maximum(0, x - .5) * .9) * (1 + .004 * np.sin(2 * np.pi * 5 * x))
    s += boom * 1.4 + hit + chord * .35
    for i in range(34): place(s, bell(rng.choice(PENT), 1.6, decay=rng.uniform(1.5, 3), amp=rng.uniform(.1, .3)), .05 + i * .05 + rng.uniform(0, .04))
    return reverb(s, .55, 1.8)
# 5. tap: a soft wooden tick when the wand touches a button
def tap():
    x = t(.25); s = np.sin(2 * np.pi * 900 * x) * np.exp(-x * 60) + lp(rng.standard_normal(len(x)), .3) * np.exp(-x * 90) * .6
    return reverb(s, .3, .6)
for name, fn in [('spell', spell), ('twinkle', twinkle), ('think', think), ('reveal', reveal), ('tap', tap)]:
    save(name, fn()); print('ok', name)
