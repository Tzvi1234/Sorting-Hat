"""Build the "Sorting Hat Display" font from the generated alphabet sheets.

Each sheet is a grid of black glyphs on white. We find the rows and the glyphs in
each row, trace every glyph with potrace, and assemble a real font with fontTools.

    python3 -I build_font.py      (run from design/font)
"""
import io, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
UPM = 1000

# Hebrew sheet order, read right-to-left inside each row.
HEB_ROWS = ["אבגדהוז", "חטיכךלמ", "םנןסעפף", "צץקרשת"]
LAT_ROWS = ["ABCDEFG", "HIJKLMN", "OPQRSTU", "VWXYZ&"]
DESCENDERS = set("ךןףץק")   # sit below the baseline
ASCENDERS = set("ל")


def ink(path):
    im = np.array(Image.open(path).convert("L"))
    return im < 128


def runs(profile, min_gap, min_len):
    """Return [start, end) spans where profile > 0, merging gaps shorter than min_gap."""
    on = profile > 0
    spans, i, n = [], 0, len(on)
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            spans.append([i, j])
            i = j
        else:
            i += 1
    merged = []
    for s in spans:
        if merged and s[0] - merged[-1][1] < min_gap:
            merged[-1][1] = s[1]
        else:
            merged.append(s)
    return [s for s in merged if s[1] - s[0] >= min_len]


def cut(mask, rows_spec, rtl):
    rows = runs(mask.sum(1), 12, 30)
    if len(rows) != len(rows_spec):
        sys.exit(f"found {len(rows)} rows, expected {len(rows_spec)}")
    out = {}
    for (y0, y1), chars in zip(rows, rows_spec):
        band = mask[y0:y1]
        cols = runs(band.sum(0), 18, 8)
        if len(cols) != len(chars):
            sys.exit(f"row {chars}: found {len(cols)} glyphs, expected {len(chars)}")
        if rtl:
            cols = cols[::-1]
        for (x0, x1), ch in zip(cols, chars):
            g = band[:, x0:x1]
            ys = np.where(g.any(1))[0]
            out[ch] = dict(bmp=g[ys[0]:ys[-1] + 1], top=y0 + ys[0], bottom=y0 + ys[-1] + 1, row=(y0, y1))
    return out


def trace(bmp):
    """potrace a boolean bitmap, return list of SVG path d strings (in bitmap pixel space, y down)."""
    h, w = bmp.shape
    pad = 4
    img = Image.fromarray(np.pad(~bmp, pad, constant_values=True).astype(np.uint8) * 255).convert("1")
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, "g.pbm")
        img.save(p)
        svg = subprocess.run(["potrace", p, "-s", "-o", "-", "--turdsize", "8", "--alphamax", "1.0", "--opttolerance", "0.3"],
                             capture_output=True, check=True).stdout
    root = ET.fromstring(svg)
    ns = {"s": "http://www.w3.org/2000/svg"}
    g = root.find(".//s:g", ns)
    # potrace writes transform="translate(0,H) scale(0.1,-0.1)" on the group
    return g.attrib.get("transform", ""), [p.attrib["d"] for p in g.findall("s:path", ns)], pad, img.size


def baseline_of(glyphs, chars):
    bottoms = [glyphs[c]["bottom"] for c in chars if c in glyphs and c not in DESCENDERS]
    return float(np.median(bottoms))


def build():
    heb = cut(ink(os.path.join(HERE, "src/hebrew-a.png")), HEB_ROWS, rtl=True)
    lat = cut(ink(os.path.join(HERE, "src/latin-a.png")), LAT_ROWS, rtl=False)

    # Repair the two finals the sheet drew too short: stretch their stem below the baseline.
    for ch in "ןך":
        g = heb[ch]
        h = g["bmp"].shape[0]
        img = Image.fromarray(g["bmp"].astype(np.uint8) * 255)
        img = img.resize((img.width, int(h * 1.55)), Image.LANCZOS)
        g["bmp"] = np.array(img) > 127
        g["bottom"] = g["top"] + g["bmp"].shape[0]

    # Target sizes in font units.
    HEB_H, CAP_H = 560, 680
    glyphs = {}

    def add(chars_rows, src, target_h, side):
        for row in chars_rows:
            base = baseline_of(src, row)
            heights = [src[c]["bottom"] - src[c]["top"] for c in row if c not in DESCENDERS and c not in ASCENDERS]
            px = float(np.median(heights))
            k = target_h / px
            for ch in row:
                g = src[ch]
                transform, paths, pad, (iw, ih) = trace(g["bmp"])
                w_px = g["bmp"].shape[1]
                adv = round(w_px * k + 2 * side)
                # bitmap y-down pixel -> font units, baseline at 0
                top_off = (base - g["top"])  # pixels from glyph top to baseline
                pen = TTGlyphPen(None)
                # potrace coords: inside the group, units are 10x pixels with y up from the bottom of the padded image.
                # Map: X_font = side + (x/10 - pad) * k ; Y_font = (y/10 - pad) * k - (ih - 2*pad - top_off) * k
                gh = g["bmp"].shape[0]
                tp = TransformPen(Cu2QuPen(pen, max_err=1.0, reverse_direction=True),
                                  (k / 10, 0, 0, k / 10, side - pad * k, (top_off - gh - pad) * k))
                for d in paths:
                    parse_path(d, tp)
                glyphs[ch] = (pen.glyph(), adv)

    add(HEB_ROWS, heb, HEB_H, 36)
    add(LAT_ROWS, lat, CAP_H, 28)

    names = {ch: f"uni{ord(ch):04X}" for ch in glyphs}
    order = [".notdef", "space"] + [names[c] for c in glyphs]
    fb = FontBuilder(UPM, isTTF=True)
    fb.setupGlyphOrder(order)
    cmap = {ord(c): names[c] for c in glyphs}
    cmap[0x20] = "space"
    # lowercase Latin maps to the capitals: this is a titling face
    for c in LAT_ROWS:
        for ch in c:
            if ch.isalpha():
                cmap[ord(ch.lower())] = names[ch]
    fb.setupCharacterMap(cmap)
    empty = TTGlyphPen(None).glyph()
    gl = {".notdef": empty, "space": empty}
    metrics = {".notdef": (500, 0), "space": (260, 0)}
    for ch, (g, adv) in glyphs.items():
        gl[names[ch]] = g
        g.recalcBounds(None) if hasattr(g, "recalcBounds") else None
        metrics[names[ch]] = (adv, 0)
    fb.setupGlyf(gl)
    for n, g in gl.items():
        if hasattr(g, "xMin") and g.numberOfContours:
            metrics[n] = (metrics[n][0], g.xMin)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=900, descent=-300)
    fb.setupNameTable({"familyName": "Sorting Hat Display", "styleName": "Regular",
                       "uniqueFontIdentifier": "SortingHatDisplay-Regular-1.0",
                       "fullName": "Sorting Hat Display", "psName": "SortingHatDisplay-Regular",
                       "version": "Version 1.000", "copyright": "Made for the Sorting Hat fan app. Generated lettering, traced."})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-300, sTypoLineGap=0, usWinAscent=1000, usWinDescent=350,
                sxHeight=HEB_H, sCapHeight=CAP_H, achVendID="HTZS", fsType=0)
    fb.setupPost()
    fb.setupDummyDSIG() if hasattr(fb, "setupDummyDSIG") else None
    out = os.path.join(HERE, "SortingHatDisplay.ttf")
    fb.save(out)
    try:
        from fontTools.ttLib import TTFont
        f = TTFont(out)
        f.flavor = "woff2"
        f.save(os.path.join(HERE, "SortingHatDisplay.woff2"))
    except Exception as e:  # brotli missing
        print("woff2 skipped:", e)
    print("glyphs:", len(glyphs), "->", out)


if __name__ == "__main__":
    build()
