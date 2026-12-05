#!/usr/bin/env python3
"""Gestalt check: the code side of people.md §7 (Gestalt pass) and §8.3 P5 — measures form on renders (limb taper/slenderness, garment–body identity, shoulder transition, arm–torso fusion, below-hip leg structure, family signatures, pair torso valley). Usage: gestalt_check.py [--fresh] [--renders DIR] [--out FILE] [--final DIR]
--final is the corpus root (default Path.home() / "workspace/svg_graphics_final": plaza + the P3 pairs; its geometry/vectors files declare each figure's frame, family, and view). Renders cache in --renders (default ./gestalt_renders); --fresh re-renders. Output: a printed catch table + gestalt_results.json (default ./gestalt_results.json). Measure definitions: references/verification.md, "gestalt_check.py measure definitions".
Regression contract: the default corpus is a negative control — every figure in it must FAIL here; a corpus figure passing clean means the tool regressed, not the figure. Severities live in people.md §7. Editorial-register only: do not run on pictogram-dialect figures, whose capsule legs and detached heads are legitimate in that register."""
import argparse, hashlib, json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--fresh", action="store_true")
ap.add_argument("--renders", default="./gestalt_renders")
ap.add_argument("--out", default="./gestalt_results.json")
ap.add_argument("--final", default=str(Path.home() / "workspace/svg_graphics_final"))
ARGS = ap.parse_args()
RENDERS = Path(ARGS.renders); RENDERS.mkdir(parents=True, exist_ok=True)
FINAL = Path(ARGS.final)

def chrome():
    base = Path.home() / ".cache/ms-playwright"
    for p in sorted(base.glob("chromium_headless_shell-*/chrome-linux/headless_shell")) + \
             sorted(base.glob("chromium-*/chrome-linux/chrome")):
        return str(p)
    raise SystemExit("no chromium found")
BROWSER = chrome()

def render_subset(svg_path: Path, ids: list[str]) -> np.ndarray:
    """One-ink mask of the given group ids, in the SVG's own coordinate frame."""
    key = hashlib.md5((str(svg_path) + "|" + ",".join(sorted(ids))).encode()).hexdigest()[:16]
    out = RENDERS / f"{svg_path.stem}_{key}.png"
    svg = svg_path.read_text()
    m = re.search(r'viewBox="([\d.\s-]+)"', svg); vb = [float(x) for x in m.group(1).split()]
    W, H = int(vb[2]), int(vb[3])
    if not out.exists() or ARGS.fresh:
        sels = ", ".join(f"#{i}, #{i} *" for i in ids)
        style = ("<style>svg * { visibility: hidden !important; }"
                 f"{sels} {{ visibility: visible !important; fill: #000 !important;"
                 " stroke: #000 !important; opacity: 1 !important; }</style>")
        svg2 = re.sub(r"(<svg[^>]*>)", r"\1" + style, svg, count=1)
        html = f'<body style="margin:0;background:#fff">{svg2}</body>'
        with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
            f.write(html); page = f.name
        subprocess.run([BROWSER, "--headless", "--disable-gpu", "--no-sandbox",
                        f"--window-size={W},{H}", f"--screenshot={out}", f"file://{page}"],
                       check=True, capture_output=True, timeout=60)
    im = np.asarray(Image.open(out).convert("L")).astype(int)
    return im < 128

# ---------- mask helpers ----------
def bbox(m):
    ys, xs = np.where(m)
    if len(xs) == 0: return None
    return (xs.min(), ys.min(), xs.max(), ys.max())

def runs_per_row(m):
    out = []
    for row in m:
        d = np.diff(np.concatenate(([0], row.view(np.int8), [0])))
        out.append(int((d == 1).sum()))
    return np.array(out)

def width_profile(m):
    w = np.zeros(m.shape[0], dtype=float)
    for y in range(m.shape[0]):
        xs = np.where(m[y])[0]
        if len(xs): w[y] = xs.max() - xs.min() + 1
    return w

def pca_profile(m):
    """Width profile along the mask's principal axis. Returns (length, widths[20], axis, centroid, t)."""
    ys, xs = np.where(m)
    pts = np.stack([xs, ys], axis=1).astype(float)
    c = pts.mean(axis=0); q = pts - c
    cov = np.cov(q.T); evals, evecs = np.linalg.eigh(cov)
    axis = evecs[:, np.argmax(evals)]; perp = np.array([-axis[1], axis[0]])
    t = q @ axis; s = q @ perp
    length = t.max() - t.min()
    nb = 20; widths = np.full(nb, np.nan)
    for i in range(nb):
        lo, hi = t.min() + length * i / nb, t.min() + length * (i + 1) / nb
        sel = (t >= lo) & (t < hi)
        if sel.sum() >= 3: widths[i] = s[sel].max() - s[sel].min() + 1
    return length, widths, axis, c, t

def taper_and_slenderness(m, prox_pt=None, dist_pt=None, fallback_ref=None):
    """Taper and slenderness on the joint segment: widths binned on the PCA axis over the joint-to-joint span only, ordered proximal->distal by the joints; taper = mean width at 65-85% of the span / at 15-35%; slenderness = mean width / joint-to-joint length. prox_pt/dist_pt are the segment's own joints (shoulder->elbow, elbow->wrist, hip->knee, knee->ankle).
Without a joint graph (prox_pt None), falls back to the centroid/PCA measures (orientation by fallback_ref projection, PCA axis length); callers mark those rows advisory."""
    ys, xs = np.where(m)
    pts = np.stack([xs, ys], axis=1).astype(float)
    c = pts.mean(axis=0); q = pts - c
    cov = np.cov(q.T); evals, evecs = np.linalg.eigh(cov)
    axis = evecs[:, np.argmax(evals)]; perp = np.array([-axis[1], axis[0]])
    t = q @ axis; s = q @ perp
    nb = 20; widths = np.full(nb, np.nan)
    if prox_pt is not None and dist_pt is not None:
        prox = np.array(prox_pt, dtype=float); dist = np.array(dist_pt, dtype=float)
        tp = float((prox - c) @ axis); td = float((dist - c) @ axis)
        lo, hi = min(tp, td), max(tp, td)
        length = float(np.hypot(*(dist - prox)))
        for i in range(nb):
            blo, bhi = lo + (hi - lo) * i / nb, lo + (hi - lo) * (i + 1) / nb
            sel = (t >= blo) & (t < bhi)
            if sel.sum() >= 3: widths[i] = s[sel].max() - s[sel].min() + 1
        if tp > td:  # bins ran distal->proximal; order proximal first
            widths = widths[::-1]
        basis = "joint"
    else:
        tmin, tmax = t.min(), t.max(); length = float(tmax - tmin)
        for i in range(nb):
            blo, bhi = tmin + length * i / nb, tmin + length * (i + 1) / nb
            sel = (t >= blo) & (t < bhi)
            if sel.sum() >= 3: widths[i] = s[sel].max() - s[sel].min() + 1
        tref = (np.array(fallback_ref) - c) @ axis
        if tref > 0: widths = widths[::-1]
        basis = "pca-fallback"
    prox_w = np.nanmean(widths[3:7]); dist_w = np.nanmean(widths[13:17])
    meanw = np.nanmean(widths)
    return {"length": round(length, 1), "prox_w": round(float(prox_w), 1),
            "dist_w": round(float(dist_w), 1), "taper": round(float(dist_w / prox_w), 3) if prox_w else None,
            "slenderness": round(float(meanw / length), 3) if length else None, "basis": basis}

def components(m):
    """4-connected component labelling via scipy; returns list of (area, mask)."""
    from scipy import ndimage
    lab, n = ndimage.label(m)
    comps = []
    for i in range(1, n + 1):
        cm = lab == i
        comps.append((int(cm.sum()), cm))
    return sorted(comps, key=lambda z: -z[0])

# ---------- corpus configuration (frames/families from the corpus records) ----------
PLAZA = FINAL / "p1_people_poses/plaza.svg"
PGEO = json.loads((FINAL / "p1_people_poses/geometry.json").read_text())
PVEC = json.loads((FINAL / "p1_people_poses/vectors.json").read_text())

FIGURES = []  # dicts: name, svg, prefix, frame{H,u,gy,crown,hip_y,shoulder_y}, view, family, joints
def _joints_flat(e):
    """Joint graph from a flat geometry entry (shR/elbowR/wristR/...).
    Returns {slot: (proximal, mid, distal)} or {} if absent."""
    J = {}
    for slot in ("arm-r", "arm-l", "leg-r", "leg-l"):
        side = "R" if slot.endswith("-r") else "L"
        if slot.startswith("arm"):
            keys = (f"sh{side}", f"elbow{side}", f"wrist{side}")
        else:
            keys = (f"hip{side}", f"knee{side}", f"ankle{side}")
        if all(k in e for k in keys):
            J[slot] = tuple(tuple(float(v) for v in e[k]) for k in keys)
    return J

def _joints_nested(e):
    """Joint graph from a nested geometry entry (arm_r{shoulder,elbow,
    wrist}, leg_r{hip,knee,ankle}). Same return shape as _joints_flat."""
    J = {}
    for slot in ("arm-r", "arm-l", "leg-r", "leg-l"):
        d = e.get(slot.replace("-", "_"))
        if not d: continue
        keys = ("shoulder", "elbow", "wrist") if slot.startswith("arm") else ("hip", "knee", "ankle")
        if all(k in d for k in keys):
            J[slot] = tuple(tuple(float(v) for v in d[k]) for k in keys)
    return J

def _view(vec):
    # Vectors record view inside posture.view ("profile facing left"),
    # not as a top-level field; reading only the top level would silently
    # audit profile figures as frontal ones.
    raw = vec.get("view") or vec.get("posture", {}).get("view") or "frontal"
    return "profile" if "profile" in str(raw) else "frontal"
for fid in ("f1", "f2", "f3", "f4", "f5", "f6"):
    fr = PGEO[fid]["frame"]; vec = PVEC["figures"][fid]
    FIGURES.append(dict(name=f"plaza-{fid}", svg=PLAZA, prefix=f"plz-{fid}",
                        H=fr["H"], u=fr["u"], gy=fr["gy"], crown=fr["crown"],
                        hip_y=fr["hip_y"], shoulder_y=fr["shoulder_y"],
                        view=_view(vec), family=vec["family"],
                        fit=("loose" if "loose" in vec.get("garment_silhouette", "") else "fitted"),
                        design_H=vec["height_design"] * (0.81 if vec["layer"] == "back" else 1.0),
                        joints=_joints_flat(PGEO[fid])))

PAIRS = {}
for scene, figs in (("embrace", ("a", "b")), ("guiding", ("supporter", "guided")), ("handhold", ("adult", "child"))):
    geo = json.loads((FINAL / f"p3_pairs_contact/geometry_{scene}.json").read_text())
    svg = FINAL / f"p3_pairs_contact/{scene}.svg"
    pre = {"embrace": "em", "guiding": "gd", "handhold": "hh"}[scene]
    PAIRS[scene] = (svg, geo)
    for f in figs:
        fr = geo["figures"][f]["frame"]
        FIGURES.append(dict(name=f"{scene}-{f}", svg=svg, prefix=f"{pre}-{f}",
                            H=fr["H"], u=fr["hl"], gy=geo["ground_y"], crown=fr["crown"],
                            hip_y=fr["hip"][1], shoulder_y=fr["crown"] + 1.35 * fr["hl"],
                            view="frontal", family=scene, design_H=fr["H"],
                            joints=_joints_nested(geo["figures"][f])))

# Declared lead-contact arms per pair scene (G8 reach applies to these only).
LEAD_ARMS = {"embrace": (("a", "arm-r"), ("b", "arm-l"))}

def gid(fig, slot): return f"{fig['prefix']}-{slot}"

results = {}
def rec(fig_name, check, value, verdict, note=""):
    results.setdefault(fig_name, []).append(dict(check=check, value=value, verdict=verdict, note=note))
    print(f"{verdict:4} {fig_name:18} {check:22} {value} {note}")

for fig in FIGURES:
    svg, name = fig["svg"], fig["name"]; H, u = fig["H"], fig["u"]
    sil = render_subset(svg, [fig["prefix"]])
    torso_m = render_subset(svg, [gid(fig, "torso")])
    tys, txs = np.where(torso_m); tcent = (txs.mean(), tys.mean()) if len(txs) else (0, 0)
    # ---- G1 taper (per segment where segment groups exist) + G2 slenderness (whole limb) ----
    SEGMENTS = {"arm-r": ("arm-r-upper", "arm-r-fore"), "arm-l": ("arm-l-upper", "arm-l-fore"),
                "leg-r": ("leg-r-upper", "leg-r-lower"), "leg-l": ("leg-l-upper", "leg-l-lower")}
    for slot in ("arm-r", "arm-l", "leg-r", "leg-l"):
        g = gid(fig, slot)
        try: lm = render_subset(svg, [g])
        except Exception: continue
        if lm.sum() < 30: continue
        J = fig.get("joints", {}).get(slot)  # (proximal, mid, distal) or None
        r = taper_and_slenderness(lm, J[0], J[2], fallback_ref=tcent) if J else \
            taper_and_slenderness(lm, fallback_ref=tcent)
        kind = "leg" if slot.startswith("leg") else "arm"
        slen_lim = 0.15 if kind == "leg" else 0.17
        seg_tapers = {}
        for i, seg in enumerate(SEGMENTS[slot]):
            try: sm = render_subset(svg, [gid(fig, seg)])
            except Exception: continue
            if sm.sum() >= 30:
                if J:
                    sr = taper_and_slenderness(sm, J[i], J[i + 1], fallback_ref=tcent)
                else:
                    sr = taper_and_slenderness(sm, fallback_ref=tcent)
                if sr["taper"] is not None: seg_tapers[seg] = sr["taper"]
        v = []
        if seg_tapers:
            worst = max(seg_tapers.values())
            if worst > 0.88: v.append("TAPER")
            taper_desc = "taper per-segment " + " ".join(
                f"{s.split('-', 2)[-1]}={t}" for s, t in sorted(seg_tapers.items()))
        else:
            if r["taper"] is not None and r["taper"] > 0.88: v.append("TAPER")
            taper_desc = f"taper whole-limb={r['taper']} (no segment groups; advisory)"
        if r["slenderness"] is not None and r["slenderness"] < slen_lim: v.append("STICK")
        rec(name, f"taper {slot}", f"{taper_desc} slen={r['slenderness']} (prox {r['prox_w']}px -> dist {r['dist_w']}px, {r['basis']} basis)",
            "FLAG " + "+".join(v) if v else "pass", f"{kind} limits: taper<=0.88 (per segment), slen>={slen_lim} (joint-segment basis)")
    # ---- G4 shoulder ramp + step (PRODUCTION FORM: torso+head+neck masks only) ----
    # Step window starts at the head's widest row, not the crown (rows above are the head's own outline
    # growth). Ramp floor 0.020H, step ceiling x1.7; upright figures only (crouch is audited by G7).
    head_m = render_subset(svg, [gid(fig, "head")])
    hb = bbox(head_m); head_w = (hb[2] - hb[0] + 1) if hb else 0
    sh_m = render_subset(svg, [gid(fig, "head"), gid(fig, "neck"), gid(fig, "torso")])
    w = width_profile(sh_m)
    wsm = np.convolve(w, np.ones(3) / 3, mode="same")
    torso_max = wsm[int(fig["shoulder_y"]):int(fig["hip_y"])].max() if fig["hip_y"] > fig["shoulder_y"] else wsm.max()
    ramp = None; step = 0.0
    y0 = int(fig["crown"])
    head_seg = wsm[y0:int(fig["crown"] + fig["u"])]
    step_start = y0 + int(np.argmax(head_seg)) if len(head_seg) else y0
    for y in range(y0, min(len(wsm) - 2, int(fig["hip_y"]))):
        if wsm[y] > 1.02 * head_w:
            yy = y
            while yy < len(wsm) and wsm[yy] < 0.9 * torso_max: yy += 1
            ramp = yy - y; break
    seg = wsm[step_start:int(fig["crown"] + 0.35 * H)]
    if len(seg) > 3:
        ratios = seg[1:] / np.maximum(seg[:-1], 1)
        step = float(np.nanmax(ratios))
    if fig["view"] == "frontal" and not fig["family"].startswith("6 Crouch"):
        v = []
        if ramp is not None and ramp / H < 0.020: v.append("NO-RAMP")
        if step > 1.7: v.append("STEP")
        rec(name, "shoulder transition", f"ramp={None if ramp is None else round(ramp / H, 3)}H step=x{round(step, 2)} head_w={head_w:.0f}px torso_max={torso_max:.0f}px",
            "FLAG " + "+".join(v) if v else "pass", "limits: ramp>=0.020H, step<=1.7 (step window from the head's widest row; torso+head+neck masks)")
    # ---- G3 garment: identity (S1), trapezoid, fill ----
    try: gm = render_subset(svg, [gid(fig, "garment-torso")])
    except Exception: gm = torso_m
    hem_y = None
    if gm.sum() > 30:
        gb = bbox(gm); gh = gb[3] - gb[1] + 1; hem_y = gb[3]
        inter = float((gm & torso_m).sum()); union = float((gm | torso_m).sum())
        iou = inter / union if union else 0.0
        fit = fig.get("fit", "fitted"); profile = "profile" in fig["view"]
        if fit == "loose":
            # Loose fit: the garment IS the silhouette; audit area, not identity (§7 G3 scoped).
            ratio = float(gm.sum() / torso_m.sum()) if torso_m.sum() else 0.0
            rec(name, "garment identity", f"loose fit: garment/torso area={ratio:.2f} (IoU={iou:.3f} n/a)",
                "FLAG IDENTITY" if ratio < 1.12 else "pass",
                "loose fit: area ratio >=1.12 (people.md §7 G3, fit-scoped)")
        elif profile:
            # Profile fitted: a correct 0.03-0.06hl offset is 1-2px of a ~30px torso;
            # audit containment margins instead of IoU (§7 G3 scoped).
            tb = bbox(torso_m); m = 0.02 * u
            margins = (tb[0] - gb[0], gb[2] - tb[2], gb[3] - tb[3])
            ok = min(margins[0], margins[1]) >= m and margins[2] >= m
            rec(name, "garment identity", f"profile containment margins back/front/hem={margins[0]:.0f}/{margins[1]:.0f}/{margins[2]:.0f}px (IoU={iou:.3f} n/a at profile depth)",
                "pass" if ok else "FLAG IDENTITY",
                "profile fitted: garment extends >=0.02hl past torso on both edges + hem (people.md §7 G3, view-scoped)")
        else:
            rec(name, "garment identity", f"IoU(garment,torso)={iou:.3f}",
                "FLAG IDENTITY" if iou >= 0.97 else "pass", "S1 if >=0.97: no body under the garment (people.md G2)")
        wtop = width_profile(gm)[gb[1] + int(0.15 * gh)]
        wbot = width_profile(gm)[gb[1] + int(0.85 * gh)]
        trap = float(wbot / wtop) if wtop else None
        fill = float(gm.sum() / ((gb[2] - gb[0] + 1) * gh))
        v = []
        if fig["view"] == "frontal" and trap and trap > 1.22: v.append("TRAPEZOID")
        if fill >= 0.93: v.append("BLOCK-FILL")
        rec(name, "garment form", f"trapezoid={None if trap is None else round(trap, 2)} fill={round(fill, 3)}",
            "FLAG " + "+".join(v) if v else "pass", "limits: trapezoid<=1.22 (frontal), fill<0.93")
    # ---- Neck form: mask THICKNESS across the minor PCA axis, view-scoped bands (G1) ----
    # (Thickness across the minor PCA axis: a path-point bbox span reads a
    # pitched/profile neck's projection rather than its thickness.)
    try: neck_m = render_subset(svg, [gid(fig, "neck")])
    except Exception: neck_m = None
    if neck_m is not None and neck_m.sum() >= 30:
        nys, nxs = np.where(neck_m)
        npts = np.stack([nxs, nys], axis=1).astype(float)
        nq = npts - npts.mean(axis=0)
        nevals, nevecs = np.linalg.eigh(np.cov(nq.T))
        minor = nevecs[:, int(np.argmin(nevals))]
        ns = nq @ minor
        thick = float(ns.max() - ns.min() + 1) / u
        profile = "profile" in fig["view"]
        lo, hi = (0.40, 0.52) if profile else (0.25, 0.35)
        v = [] if lo <= thick <= hi else ["WIDTH"]
        rec(name, "neck proportions", f"neck thickness={thick:.2f}hl (band {lo}-{hi}, {'profile' if profile else 'frontal'}, minor-axis)",
            "FLAG " + "+".join(v) if v else "pass", "people.md G1/§7: view-scoped neck thickness (visible height not measured)")
    # ---- G5 arm-torso fusion ----
    if fig["family"].startswith(("1 Standing", "2 Walking")) or name in ("guiding-supporter", "handhold-adult", "handhold-child"):
        band = sil[int(fig["shoulder_y"]):int(fig["shoulder_y"] + 0.85 * u)]
        rpc = runs_per_row(band)
        fused = float((rpc <= 1).mean()) if len(rpc) else None
        rec(name, "arm-torso fusion", f"single-run rows={None if fused is None else round(fused, 2)} of upper-arm band",
            "FLAG FUSED" if fused is not None and fused >= 0.8 else "pass",
            "limit: <0.80 single-run rows (a clear arm makes >=2 runs)")
    # ---- G6 below-hip leg structure (origin: leg-separation line = hip + 0.38hl, or garment hem if lower) ----
    # Components counted on leg-slot ink only; a component is a leg mass only if it spans at least
    # half the line-to-ground distance (excludes ground shadows and hanging-arm hand tips).
    pelvis_bottom = fig["hip_y"] + 0.38 * u
    leg_ink = render_subset(svg, [gid(fig, "leg-r"), gid(fig, "leg-l")])
    g6_ink = leg_ink if leg_ink.sum() >= 30 else sil
    below = g6_ink.copy(); below[:int(pelvis_bottom), :] = False
    span = max(1.0, fig["gy"] - pelvis_bottom)
    def _extent(cm):
        ys = np.where(cm.any(axis=1))[0]
        return (ys.max() - ys.min() + 1) if len(ys) else 0
    comps = [c for c in components(below)
             if c[0] >= 0.005 * sil.sum() and _extent(c[1]) >= 0.5 * span]
    if fig["family"].startswith(("1 Standing", "2 Walking")) or fig["family"] in ("embrace", "guiding", "handhold"):
        rec(name, "below-hip protrusions", f"count={len(comps)} areas={[c[0] for c in comps]}",
            "pass" if len(comps) == 2 else "FLAG COUNT", "standing/walking expect exactly 2 leg masses below the pelvis close (leg-slot ink, extent>=half the line-to-ground span; shadows and hand tips are not leg masses)")
        if len(comps) == 2:
            (a1, m1), (a2, m2) = comps
            # Inseam notch: the background channel between the two leg components, from its topmost
            # row to the ground, counted from the lower of garment hem / pelvis-close bottom. (The
            # combined-span highest-gap-row definition inverts the measure and flags separated legs.)
            origin = max(hem_y if hem_y is not None else 0, pelvis_bottom)
            top = None
            for y in range(int(pelvis_bottom), int(fig["gy"])):
                r1 = np.where(m1[y])[0]; r2 = np.where(m2[y])[0]
                if not (len(r1) and len(r2)): continue
                gap = max(r2.min() - r1.max(), r1.min() - r2.max()) - 1
                if gap >= 3: top = y
                break  # first row with both legs present decides: channel or fusion
            notch = max(0.0, fig["gy"] - max(top, origin)) if top is not None else 0.0
            leglen = fig["gy"] - origin
            rec(name, "inseam notch", f"notch={notch:.0f}px = {notch / leglen:.2f} of below-origin leg length",
                "FLAG SHALLOW" if leglen and notch / leglen < 0.45 else "pass", "limit: >=0.45, measured from the lower of garment hem / pelvis-close bottom")
        lr = render_subset(svg, [gid(fig, "leg-r")]); ll = render_subset(svg, [gid(fig, "leg-l")])
        if lr.sum() and ll.sum():
            cross = float((lr & ll).sum() / min(lr.sum(), ll.sum()))
            rec(name, "leg crossing", f"leg-mask overlap={round(cross, 3)} of smaller leg",
                "FLAG CROSS" if cross > 0.05 else "pass", "frontal standing/walking limit: <=0.05")
    # ---- G9 band mass shares (INFO ONLY — weak discriminator, not gated) ----
    if fig["family"].startswith(("1 Standing", "2 Walking")) or fig["family"] in ("embrace", "guiding", "handhold"):
        tot = sil.sum()
        head_b = sil[int(fig["crown"]):int(fig["crown"] + u), :].sum() / tot
        torso_b = sil[int(fig["crown"] + u):int(fig["hip_y"]), :].sum() / tot
        rec(name, "band mass shares", f"head={head_b:.2f} torso={torso_b:.2f} legs={1 - head_b - torso_b:.2f}",
            "info", "not gated (slab-ness is form, not gross mass distribution)")
    # ---- G7 family signatures ----
    sb = bbox(sil)
    if fig["family"].startswith("4 Seated-chair"):
        # Sitting height, crown -> seat line (people.md §4 states both numbers; crown->sole is not this measure).
        seat_y = PGEO[fig["prefix"].split("-")[-1]]["torso_bbox"][3]
        ratio = (seat_y - sb[1]) / fig["H"]
        rec(name, "seated-chair sitting height", f"crown->seat/standing={ratio:.2f} (crown->sole extent={(sb[3] - sb[1] + 1) / fig['H']:.2f})",
            "pass" if 0.50 <= ratio <= 0.62 else "FLAG RATIO", "people.md §4: sitting height 0.53-0.58 (±tol)")
    if fig["family"].startswith("5 Seated-ground"):
        lr = render_subset(svg, [gid(fig, "leg-r")]); ll = render_subset(svg, [gid(fig, "leg-l")])
        def axis_angle(m):
            _, _, ax, _, _ = pca_profile(m); return ax
        a1, a2 = axis_angle(lr), axis_angle(ll)
        ang = float(np.degrees(np.arccos(np.clip(abs(a1 @ a2), -1, 1))))
        # Crossed audit = CENTRE-CROSSING, not axis angle (G8): in frontal
        # projection the thigh and shin axes of crossed and split legs alike
        # measure 12-15deg; what separates them is ink across the centre line.
        cx = tcent[0]
        def opp_frac(m):
            ys, xs = np.where(m)
            if not len(xs): return 0.0
            home_right = xs.mean() >= cx
            return float((xs < cx).mean()) if home_right else float((xs > cx).mean())
        ofr, ofl = opp_frac(lr), opp_frac(ll)
        asp = (sb[3] - sb[1] + 1) / (sb[2] - sb[0] + 1)
        # Second condition = compactness: the crossed form is a folded mass (silhouette H/W ~0.98);
        # an extended splay is wide and flat (0.77). Leg-mask height separates nothing and is not used.
        rec(name, "seated-ground form", f"opposite-side ink leg-r={ofr:.2f} leg-l={ofl:.2f} silhouette H/W={asp:.2f} (axis angle={ang:.0f}deg, info)",
            "FLAG SPLIT-FLAT" if min(ofr, ofl) < 0.10 or asp < 0.85 else "pass", "declared crossed legs: ink crosses the centre line (>=10% opposite-side) and the mass is folded/compact (H/W>=0.85)")
    if fig["family"].startswith("6 Crouch"):
        comp = (sb[3] - sb[1] + 1) / fig["design_H"]
        hm = render_subset(svg, [gid(fig, "head")]); hys, hxs = np.where(hm)
        feet = sil[int(fig["gy"]) - 6:int(fig["gy"]) + 1, :]
        fxs = np.where(feet.any(axis=0))[0]
        off = (hxs.mean() - (fxs.min() + fxs.max()) / 2) / H if len(fxs) else 0
        v = []
        if comp > 0.85: v.append("NOT-CROUCHED")
        if comp < 0.52: v.append("OVER-DEEP")
        if abs(off) > 0.18: v.append("LEAN")
        rec(name, "crouch form", f"height/standing={comp:.2f} head offset from support mid={off:.2f}H",
            "FLAG " + "+".join(v) if v else "pass", "limits: compression in the declared variant's band (working 0.70-0.85, deep 0.52-0.70; union audited here, variant audit is §7's)")

# ---- PAIR checks (P5 gestalt measures) ----
for scene, (svg, geo) in PAIRS.items():
    pre = {"embrace": "em", "guiding": "gd", "handhold": "hh"}[scene]
    fids = list(geo["figures"].keys())
    pair_sil = render_subset(svg, [f"{pre}-{f}" for f in fids])
    heads = []
    for f in fids:
        hm = render_subset(svg, [f"{pre}-{f}-head"]); ys, xs = np.where(hm)
        fr = geo["figures"][f]["frame"]
        heads.append((xs.mean(), fr["crown"] + 1.35 * fr["hl"], fr["hip"][1]))
    x0, x1 = sorted(h[0] for h in heads)
    band_top = int(max(h[1] for h in heads)); band_bot = int(min(h[2] for h in heads))
    band = pair_sil[band_top:band_bot, int(x0):int(x1) + 1]
    if band.size:
        colfrac = band.mean(axis=0)
        # Valley is family-scoped (P5): separation-class pairs gate at <=0.80
        # (proven pairs sit at 0.00-0.08); merge-class constructions (dance
        # closed, embrace) merge torsos legitimately — info only.
        MERGE_CLASS = {"embrace"}
        if scene in MERGE_CLASS:
            rec(f"pair-{scene}", "torso valley", f"min column ink between head centroids in torso band={colfrac.min():.2f}",
                "info", "merge-class construction: valley not gated (P5 family scoping)")
        else:
            rec(f"pair-{scene}", "torso valley", f"min column ink between head centroids in torso band={colfrac.min():.2f}",
                "FLAG MERGED" if colfrac.min() > 0.80 else "pass",
                "limit: <=0.80 (some background valley must separate the torsos in one ink)")
    if scene in LEAD_ARMS:
        partner = {"a": "b", "b": "a"}
        for fa, slot in LEAD_ARMS[scene]:
            fb = partner[fa]
            tm = render_subset(svg, [f"{pre}-{fb}-torso"]); tb = bbox(tm)
            am = render_subset(svg, [f"{pre}-{fa}-{slot}"])
            ys, xs = np.where(am)
            if not len(xs): continue
            inside = xs[(xs >= tb[0]) & (xs <= tb[2])]
            reach = (inside.max() - tb[0]) / (tb[2] - tb[0] + 1) if len(inside) else 0.0
            rec(f"pair-{scene}", f"reach {pre}-{fa}-{slot} into partner torso", f"reach={reach:.2f} of partner torso width",
                "FLAG STUB" if reach < 0.35 else "pass", "declared lead-contact arms only: cross >=0.35 of partner torso")

Path(ARGS.out).write_text(json.dumps(results, indent=1))
nflag = sum(1 for v in results.values() for r in v if r["verdict"].startswith("FLAG"))
nmeas = sum(len(v) for v in results.values())
print(f"\n== {nmeas} measurements, {nflag} FLAGs across {len(results)} figures/pairs ==")
