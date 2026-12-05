#!/usr/bin/env python3
"""Render an SVG at a size ladder on its theme's surfaces as a contact sheet. Usage: render_ladder.py <file.svg> <out.png> [--theme NAME] [--widths 48,96,240,480]
Rows use the theme's actual paper colour and its contrasting surface; cells are labelled with width + surface. Also writes <out-stem>_<largest-width>.png (the largest render on theme paper, named for compare_render.py); sources at least 960 px wide get a 960 rung so delivery-size legibility is inspected at full canvas width."""
import argparse, json, re, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

def chrome():
    base = Path.home() / ".cache/ms-playwright"
    for p in sorted(base.glob("chromium_headless_shell-*/chrome-linux/headless_shell")) + \
             sorted(base.glob("chromium-*/chrome-linux/chrome")):
        return str(p)
    raise SystemExit("no chromium found under ~/.cache/ms-playwright")

def shot(browser, html, out, w, h):
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
        f.write(html); page = f.name
    subprocess.run([browser, "--headless", "--disable-gpu", "--no-sandbox",
                    f"--window-size={w},{h}", f"--screenshot={out}", f"file://{page}"],
                   check=True, capture_output=True, timeout=60)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("file"); ap.add_argument("out")
    ap.add_argument("--theme", default="editorial-light")
    ap.add_argument("--widths", default="48,96,240,480")
    a = ap.parse_args()
    widths = [int(x) for x in a.widths.split(",")]
    tpath = Path(__file__).parent.parent / "references" / "themes.json"
    themes = json.loads(tpath.read_text()); table = themes[a.theme]
    surfaces = [(table["paper"], f"{a.theme} paper"), ("#141414" if table["paper"] != "#141414" else "#FFFFFF", "contrast")]
    svg_path = Path(a.file).resolve(); svg = svg_path.read_text()
    m = re.search(r'viewBox="([\d.\s-]+)"', svg); vb = [float(x) for x in m.group(1).split()]
    aspect = vb[3] / vb[2]
    if vb[2] >= 960 and 960 not in widths:
        widths = sorted(widths + [960])
    browser = chrome(); tmp = Path(tempfile.mkdtemp()); rows = []
    for bg, label in surfaces:
        cells = []
        for wpx in widths:
            hpx = max(8, round(wpx * aspect))
            html = (f'<body style="margin:0;background:{bg}">'
                    f'<div style="width:{wpx}px;height:{hpx}px">{svg.replace("<svg ", f"<svg width=\"{wpx}\" height=\"{hpx}\" ", 1)}</div></body>')
            p = tmp / f"{label}_{wpx}.png"; shot(browser, html, str(p), wpx, hpx)
            im = Image.open(p).convert("RGB"); cells.append((wpx, im))
            if label.endswith("paper") and wpx == max(widths):
                im.save(str(Path(a.out).with_name(Path(a.out).stem + f"_{wpx}.png")))
        H = max(im.height for _, im in cells) + 16; W = sum(im.width for _, im in cells) + 10 * len(cells)
        row = Image.new("RGB", (W, H), (190, 190, 190)); d = ImageDraw.Draw(row); x = 0
        for wpx, im in cells:
            row.paste(im, (x, 16)); d.text((x + 2, 2), f"{label} {wpx}px", fill=(0, 0, 0)); x += im.width + 10
        rows.append(row)
    W = max(r.width for r in rows); H = sum(r.height for r in rows) + 10
    sheet = Image.new("RGB", (W, H), (150, 150, 150)); y = 0
    for r in rows: sheet.paste(r, (0, y)); y += r.height + 10
    sheet.save(a.out)
    print(f"sheet -> {a.out} ({sheet.size[0]}x{sheet.size[1]}); largest paper render -> {Path(a.out).stem}_{max(widths)}.png")

if __name__ == "__main__":
    main()
