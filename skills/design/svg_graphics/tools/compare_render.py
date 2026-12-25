#!/usr/bin/env python3
"""Compare a rendered SVG (PNG) against its reference/seed image. Usage: compare_render.py <reference> <render> [--theme NAME] [--themes PATH]
Aspect is preserved (letterbox pad to square). Emits per-band (20) row/column IoU (the diff profile), row/col ink-profile correlations, and palette distance vs the reference; --theme also computes distance vs the theme palette (the Original-mode bar).
Reports light-on-light risk for both sides: the share of each subject within mask threshold of its own background (those pixels cannot enter the mask, capping IoU — the meter-limited rule)."""
import argparse, json
from pathlib import Path
import numpy as np
from PIL import Image

def load_rgba(p):
    im = Image.open(p)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA"); alpha = np.asarray(rgba)[:, :, 3].astype(float)
        rgb = np.asarray(rgba.convert("RGB")).astype(float)
        rgb = rgb * (alpha[:, :, None] / 255.0) + 255 * (1 - alpha[:, :, None] / 255.0)
        return rgb, alpha
    return np.asarray(im.convert("RGB")).astype(float), None

def mask_of(arr, alpha):
    h, w, _ = arr.shape
    corners = np.concatenate([arr[:max(2,h//20), :max(2,w//20)].reshape(-1,3),
                              arr[:max(2,h//20), -max(2,w//20):].reshape(-1,3),
                              arr[-max(2,h//20):, :max(2,w//20)].reshape(-1,3),
                              arr[-max(2,h//20):, -max(2,w//20):].reshape(-1,3)])
    bg = np.median(corners, axis=0)
    m = np.abs(arr - bg).sum(axis=2) > 36
    if alpha is not None and alpha.min() < 250: m = m | (alpha < 250)
    return m, bg

def norm(arr, mask, n=200):
    ys, xs = np.where(mask)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    ca = arr[y0:y1+1, x0:x1+1]; cm = mask[y0:y1+1, x0:x1+1]
    bh, bw = cm.shape; s = n / max(bw, bh)
    nw, nh = max(1, round(bw * s)), max(1, round(bh * s))
    ia = np.asarray(Image.fromarray(ca.astype(np.uint8)).resize((nw, nh))).astype(float)
    im = np.asarray(Image.fromarray((cm * 255).astype(np.uint8)).resize((nw, nh))) > 127
    out_a = np.zeros((n, n, 3)); out_m = np.zeros((n, n), bool)
    oy, ox = (n - nh) // 2, (n - nw) // 2
    out_a[oy:oy+nh, ox:ox+nw] = ia; out_m[oy:oy+nh, ox:ox+nw] = im
    return out_a, out_m, bw / bh

def band_iou(a, b, axis, bands=20):
    aa = np.array_split(a, bands, axis=axis); bb = np.array_split(b, bands, axis=axis)
    out = []
    for x, y in zip(aa, bb):
        u = (x | y).sum(); out.append(round(float((x & y).sum() / u), 2) if u else 1.0)
    return out

def profile(mask, axis, bands=20):
    parts = np.array_split(mask.sum(axis=axis), bands)
    denom = mask.shape[1 - axis]
    return np.array([p.sum() / (len(p) * denom) for p in parts])

def pal_dist(pix, targets):
    if not len(pix) or not len(targets): return None
    d = np.sqrt(((pix[:, None, :] - targets[None, :, :]) ** 2).sum(axis=2)).min(axis=1).mean() / 441.0
    return round(float(d), 3)

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("reference"); ap.add_argument("render")
    ap.add_argument("--theme", default=None); ap.add_argument("--themes", default=None)
    a = ap.parse_args()
    ref, ra = load_rgba(a.reference); ren, na = load_rgba(a.render)
    rm, rbg = mask_of(ref, ra); nm, nbg = mask_of(ren, na)
    # light-on-light risk: pixels close to their own bg are mask-invisible;
    # estimate via pixels within threshold anywhere (upper bound indicator).
    def sub_threshold_share(arr, bg):
        return round(float((np.abs(arr - bg).sum(axis=2) <= 36).mean()), 3)
    ra_, rmask, r_asp = norm(ref, rm); na_, nmask, n_asp = norm(ren, nm)
    inter = (rmask & nmask).sum(); union = (rmask | nmask).sum()
    iou = float(inter / union) if union else 0.0
    mad = float(np.abs(ra_ - na_).mean() / 255.0)
    rp = ra_[rmask][::37]; npix = na_[nmask][::37]
    out = {"iou": round(iou, 3), "mad": round(mad, 3),
           "reference_sub_threshold_share": sub_threshold_share(ref, rbg),
           "render_sub_threshold_share": sub_threshold_share(ren, nbg),
           "palette_dist_vs_reference": pal_dist(npix, rp),
           "aspect_ref": round(r_asp, 3), "aspect_render": round(n_asp, 3),
           "aspect_error": round(abs(r_asp - n_asp) / r_asp, 3),
           "row_band_iou": band_iou(rmask, nmask, 0), "col_band_iou": band_iou(rmask, nmask, 1)}
    for axis, key in ((1, "row"), (0, "col")):
        p1, p2 = profile(rmask, axis), profile(nmask, axis)
        out[f"{key}_profile_corr"] = round(float(np.corrcoef(p1, p2)[0, 1]), 3) if p1.std() and p2.std() else None
    if a.theme:
        tpath = Path(a.themes) if a.themes else Path(__file__).parent.parent / "references" / "themes.json"
        import json as _j; themes = _j.loads(Path(tpath).read_text())
        table = dict(themes.get("stable", {})); table.update(themes[a.theme])
        targets = np.array([[int(v[i:i+2], 16) for i in (1, 3, 5)] for v in table.values()], dtype=float)
        out["palette_dist_vs_theme"] = pal_dist(npix, targets)
    print(json.dumps(out, indent=1))

if __name__ == "__main__":
    main()
