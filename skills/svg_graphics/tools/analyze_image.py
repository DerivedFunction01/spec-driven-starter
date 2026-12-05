#!/usr/bin/env python3
"""Analyze a reference/seed image with PIL+numpy. Usage: analyze_image.py <image> [--colors 8] [--mask-out PATH] [--bands 20]
Transparent images: the alpha channel defines the subject; RGB is composited onto white for palette (never read alpha as black). Always writes a silhouette mask PNG (default <file>_silhouette.png).
Prints JSON with palette, bbox, and row/col ink profiles at --bands resolution (20 = build default). Coverage > 0.9 = full-bleed scene: bbox/profiles describe the frame, so a warning (stderr + JSON "warnings") names the working routes — per-colour segmentation or a builder density grid."""
import argparse, json, sys
from pathlib import Path
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("image"); ap.add_argument("--colors", type=int, default=8)
    ap.add_argument("--mask-out", default=None); ap.add_argument("--bands", type=int, default=20)
    a = ap.parse_args()
    raw = Image.open(a.image)
    has_alpha = raw.mode in ("RGBA", "LA") or (raw.mode == "P" and "transparency" in raw.info)
    im = raw.convert("RGBA") if has_alpha else raw.convert("RGB")
    w, h = im.size
    if has_alpha:
        alpha = np.asarray(im)[:, :, 3].astype(int)
        rgb = np.asarray(im.convert("RGB")).astype(int)
        # composite onto white where transparent, for palette/corner logic
        comp = (rgb * (alpha[:, :, None] / 255.0) + 255 * (1 - alpha[:, :, None] / 255.0)).astype(int)
    else:
        alpha = None; comp = np.asarray(im).astype(int)
    corners = np.concatenate([comp[:max(2,h//20), :max(2,w//20)].reshape(-1,3),
                              comp[:max(2,h//20), -max(2,w//20):].reshape(-1,3),
                              comp[-max(2,h//20):, :max(2,w//20)].reshape(-1,3),
                              comp[-max(2,h//20):, -max(2,w//20):].reshape(-1,3)])
    bg = np.median(corners, axis=0)
    dist = np.abs(comp - bg).sum(axis=2)
    mask = dist > 36
    if alpha is not None and alpha.min() < 250:
        mask = mask | (alpha < 250)
    ys, xs = np.where(mask)
    if len(xs) == 0:
        print(json.dumps({"error": "no subject found"})); return
    bbox = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
    bw, bh = bbox[2]-bbox[0]+1, bbox[3]-bbox[1]+1
    subj = comp[mask]
    step = max(1, len(subj)//20000)
    sample = subj[::step]
    q = (sample // 32) * 32 + 16
    keys, counts = np.unique(q, axis=0, return_counts=True)
    order = np.argsort(-counts)[:a.colors]
    palette = [{"hex": "#%02X%02X%02X" % tuple(keys[i]), "share": round(float(counts[i]/counts.sum()), 4)} for i in order]
    def bands_profile(m, axis):
        sums = np.array_split(m.sum(axis=axis), a.bands)
        denom = w if axis == 1 else h
        return [round(float(c.sum() / (len(c) * denom)), 3) for c in sums]
    mask_out = a.mask_out or str(Path(a.image).with_name(Path(a.image).stem + "_silhouette.png"))
    Image.fromarray((mask*255).astype(np.uint8)).save(mask_out)
    coverage = float(mask.mean())
    warnings = []
    if coverage > 0.9:
        msg = ("FULL-BLEED SCENE: subject coverage %.3f > 0.9 — the bounding box and the "
               "row/column ink profiles describe the FRAME, not a subject, and cannot place "
               "parts. Use per-colour segmentation of the reference or a builder-written "
               "density grid to establish component positions." % coverage)
        warnings.append(msg)
        print("WARNING: " + msg, file=sys.stderr)
    print(json.dumps({
        "file": str(a.image), "size": [w, h], "has_alpha": bool(has_alpha),
        "background_hex": "#%02X%02X%02X" % tuple(bg.astype(int)),
        "subject_bbox": bbox, "subject_wh": [bw, bh], "subject_aspect_w_over_h": round(bw/bh, 3),
        "subject_coverage": round(coverage, 4),
        "warnings": warnings,
        "palette": palette,
        f"row_ink_profile_{a.bands}": bands_profile(mask, 1),
        f"col_ink_profile_{a.bands}": bands_profile(mask, 0),
        "mask_out": mask_out,
    }, indent=1))

if __name__ == "__main__":
    main()
