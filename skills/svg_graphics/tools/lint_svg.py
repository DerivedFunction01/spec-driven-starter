#!/usr/bin/env python3
"""Lint an SVG against the svg_graphics skill rules. Usage: lint_svg.py <file.svg> --tier spot|mark|scene|complex
<defs> shapes count toward the tier budget/floor and their fills/strokes are role-checked; scene and defs counts are reported separately and summed. The atmosphere exemption is a declaration: a <defs> group carrying data-atmosphere="field" exempts its <use> instances from the Complex instance cap.
Complex: subpath budget cap 600 (scene + defs) and five canvases — 960x540, 1200x675, 1080x720 (3:2), 1200x900 (4:3), 675x1200 (portrait). Reuse ratio is reported, not gated (it gates only repeat-class scenes, the coverage check's knowledge). External references are checked on parsed href/src attributes (SVG xmlns whitelisted); tier floors enforced; subpaths reported."""
import argparse, sys, xml.etree.ElementTree as ET
from pathlib import Path

# tier: (canvases, min_shapes, max_shapes, max_bytes)
TIERS = {
    "mark":  ([(64, 64)], 3, 8, 4096),
    "spot":  ([(480, 360), (360, 480), (420, 420)], 12, 45, 30720),
    "scene": ([(960, 540), (540, 960)], 30, 90, 61440),
    "complex": ([(960, 540), (1200, 675), (1080, 720), (1200, 900), (675, 1200)], 30, 140, 122880),
}
BANNED = {"script", "image", "style", "text", "foreignObject"}
SHAPE_TAGS = {"path", "circle", "ellipse", "rect", "polygon", "polyline", "line"}
MAX_USE = 60
MAX_SUBPATHS_COMPLEX = 600
SVG_NS = "http://www.w3.org/2000/svg"

def local(t): return t.rsplit("}", 1)[-1]

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("file"); ap.add_argument("--tier", default="spot", choices=list(TIERS))
    a = ap.parse_args()
    raw = Path(a.file).read_text(); size = len(raw.encode())
    fails = []
    if "var(--" in raw: fails.append("CSS var() present (exports must carry static hex)")
    root = ET.fromstring(raw)
    canvases, mn, mx, max_bytes = TIERS[a.tier]
    vb = root.get("viewBox", "")
    try: vbn = [float(x) for x in vb.replace(",", " ").split()]
    except Exception: vbn = []
    if len(vbn) == 4 and (int(vbn[2]), int(vbn[3])) not in canvases:
        fails.append(f"viewBox {vb} not a {a.tier} canvas {canvases}")
    shapes_scene = 0; shapes_defs = 0; subpaths_scene = 0; subpaths_defs = 0
    unroled = []; uses = []; atmos_ids = set()
    def walk(el, in_defs=False):
        nonlocal shapes_scene, shapes_defs, subpaths_scene, subpaths_defs
        t = local(el.tag)
        in_defs = in_defs or t in ("defs", "clipPath")
        if t in BANNED: fails.append(f"banned element <{t}>")
        for attr in ("href", "{http://www.w3.org/1999/xlink}href", "src"):
            v = el.get(attr)
            if v and not v.startswith("#"): fails.append(f"external reference {attr}={v}")
        if in_defs and el.get("data-atmosphere") == "field" and el.get("id"):
            atmos_ids.add("#" + el.get("id"))
        if t == "use":
            uses.append(el.get("href") or el.get("{http://www.w3.org/1999/xlink}href") or "")
        if t in SHAPE_TAGS:
            if in_defs: shapes_defs += 1
            else: shapes_scene += 1
            if t == "path":
                n = (el.get("d") or "").count("M")
                if in_defs: subpaths_defs += n
                else: subpaths_scene += n
            for kind in ("fill", "stroke"):
                val = el.get(kind)
                if val and val != "none" and not (el.get("data-t") or el.get(f"data-t-{kind}")):
                    where = "defs " if in_defs else ""
                    unroled.append(f"{where}<{t}> {kind}={val} without data-t/data-t-{kind}")
        for c in el: walk(c, in_defs)
    walk(root)
    shapes = shapes_scene + shapes_defs
    subpaths = subpaths_scene + subpaths_defs
    if shapes > mx: fails.append(f"shape count {shapes} (scene {shapes_scene} + defs {shapes_defs}) > tier budget {mx}")
    if shapes < mn: fails.append(f"shape count {shapes} (scene {shapes_scene} + defs {shapes_defs}) < tier floor {mn} (too generic — detail budget unspent)")
    if size > max_bytes: fails.append(f"file size {size}B > tier guide {max_bytes}B")
    ratio = None
    if a.tier == "complex":
        atmos_uses = [u for u in uses if u in atmos_ids]
        counted_uses = [u for u in uses if u not in atmos_ids]
        if len(counted_uses) > MAX_USE:
            fails.append(f"use instances {len(counted_uses)} > complex cap {MAX_USE} "
                         f"({len(atmos_uses)} more exempt via data-atmosphere=\"field\" parts)")
        if subpaths > MAX_SUBPATHS_COMPLEX:
            fails.append(f"subpath count {subpaths} (scene {subpaths_scene} + defs {subpaths_defs}) > complex budget {MAX_SUBPATHS_COMPLEX}")
        distinct_parts = len(set(uses))
        if uses: ratio = len(uses) / max(1, distinct_parts)
    fails += unroled[:8]
    if len(unroled) > 8: fails.append(f"...and {len(unroled)-8} more unroled fills")
    ratio_s = f" reuse={ratio:.1f}" if ratio is not None else ""
    print(("FAIL " + a.file + "\n  " + "\n  ".join(fails)) if fails
          else f"PASS {a.file} tier={a.tier} shapes={shapes} (scene {shapes_scene} + defs {shapes_defs}) "
               f"subpaths={subpaths} uses={len(uses)}{ratio_s} bytes={size}")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
