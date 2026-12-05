#!/usr/bin/env python3
"""Prominence audit for an SVG. Usage: prominence_audit.py <file.svg> --lead <group-id> [--marker <role-or-#RRGGBB>] [--classmates id1,id2,...] [--layers "Name=id1,id2;Name2=id3,..."] [--floor 0.10]
Reports: (a) reserved-hue audit — every fill colour inside the Lead group and whether it occurs outside it; any non-Lead fill within the floor distance of the marker colour (the Lead's individuating colour: --marker, or its most saturated fill) is a leak; (b) the marker's minimum palette distance (RGB euclidean on 0-255 channels, normalized by 441) to class-mate subject fills (default: all fills outside the Lead), excluding structural roles (line, paper) when the file carries data-t attributes — the report says so when it does not.
Reports: (c) with --layers, per-layer detail density — per subject group, shapes + subpaths (lint_svg's counting), a <use> weighted by its part's shapes + subpaths, per-layer means in the order given; a group that is a <use> or subpath field is divided by its instance/subpath count (density is per subject, never a raw group total). Exit: 0 = pass, 1 = reserved-hue leak or marker distance below the floor, 2 = usage error (unknown id, no marker found)."""
import argparse, colorsys, sys
import xml.etree.ElementTree as ET
from pathlib import Path

SHAPE_TAGS = {"path", "circle", "ellipse", "rect", "polygon", "polyline", "line"}
STRUCTURAL_ROLES = {"line", "paper"}
FLOOR_DEFAULT = 0.10


def local(t):
    return t.rsplit("}", 1)[-1]


def hex_to_rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return None
    try:
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    except ValueError:
        return None


def pal_dist(rgb1, rgb2):
    return sum((a - b) ** 2 for a, b in zip(rgb1, rgb2)) ** 0.5 / 441.0


def saturation(rgb):
    r, g, b = (c / 255.0 for c in rgb)
    return colorsys.rgb_to_hsv(r, g, b)[1]


def hue_sector(rgb):
    """One of 12 hue sectors (30 degrees each); None for near-neutral fills,
    which carry no hue and must not inflate a layer's hue count."""
    r, g, b = (c / 255.0 for c in rgb)
    h, s, _ = colorsys.rgb_to_hsv(r, g, b)
    if s < 0.08:
        return None
    return int(h * 12) % 12


class Svg:
    def __init__(self, path):
        self.root = ET.fromstring(Path(path).read_text())
        self.by_id = {}
        for el in self.root.iter():
            if el.get("id"):
                self.by_id[el.get("id")] = el
        self.has_roles = any(
            el.get("data-t-fill") or el.get("data-t") for el in self.root.iter())

    def resolve_use(self, el):
        href = el.get("href") or el.get("{http://www.w3.org/1999/xlink}href")
        if href and href.startswith("#"):
            return self.by_id.get(href[1:])
        return None

    def collect_fills(self, el, fill=None, role=None, seen=frozenset()):
        """Yield (hex, role, owner_id) for every rendered shape fill in the
        subtree, honouring fill/role inheritance and <use> resolution."""
        own_fill = el.get("fill")
        if own_fill is not None:
            fill = own_fill
        own_role = el.get("data-t-fill") or el.get("data-t")
        if own_role is not None:
            role = own_role
        tag = local(el.tag)
        if tag == "use":
            target = self.resolve_use(el)
            if target is not None and id(target) not in seen:
                yield from self.collect_fills(target, fill, role, seen | {id(target)})
            return
        if tag in SHAPE_TAGS and fill and fill.lower() != "none":
            rgb = hex_to_rgb(fill)
            if rgb is not None:
                yield (fill.upper() if not fill.startswith("#") else "#" + fill[1:].upper(),
                       rgb, role, el.get("id"))
        for child in el:
            yield from self.collect_fills(child, fill, role, seen)

    def fills_outside(self, lead_el):
        """All rendered fills in the document except inside the Lead subtree
        (<defs> content counts only where a <use> renders it)."""
        out = []

        def walk(el):
            if el is lead_el:
                return
            if local(el.tag) == "defs":
                return
            if local(el.tag) == "use":
                out.extend(self.collect_fills(el))
                return
            if local(el.tag) in SHAPE_TAGS:
                out.extend(self.collect_fills(el))
                return
            for child in el:
                walk(child)

        walk(self.root)
        return out

    def detail(self, el, seen=frozenset()):
        """Shapes + subpaths in the subtree; a <use> contributes its part's
        count once per instance."""
        tag = local(el.tag)
        if tag == "use":
            target = self.resolve_use(el)
            if target is not None and id(target) not in seen:
                return self.detail(target, seen | {id(target)})
            return 0
        n = 0
        if tag in SHAPE_TAGS:
            n += 1
            if tag == "path":
                n += (el.get("d") or "").count("M")
        for child in el:
            n += self.detail(child, seen)
        return n

    def use_count(self, el):
        n = 1 if local(el.tag) == "use" else 0
        return n + sum(self.use_count(c) for c in el)

    def shape_count(self, el, seen=frozenset()):
        tag = local(el.tag)
        if tag == "use":
            target = self.resolve_use(el)
            if target is not None and id(target) not in seen:
                return self.shape_count(target, seen | {id(target)})
            return 0
        n = 1 if tag in SHAPE_TAGS else 0
        return n + sum(self.shape_count(c, seen) for c in el)

    def subpath_count(self, el, seen=frozenset()):
        tag = local(el.tag)
        if tag == "use":
            target = self.resolve_use(el)
            if target is not None and id(target) not in seen:
                return self.subpath_count(target, seen | {id(target)})
            return 0
        n = (el.get("d") or "").count("M") if tag == "path" else 0
        return n + sum(self.subpath_count(c, seen) for c in el)


def subject_fills(fills, has_roles):
    """Drop shared structural roles (line, paper) when roles are known."""
    if not has_roles:
        return fills
    return [f for f in fills if f[2] not in STRUCTURAL_ROLES]


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--lead", required=True)
    ap.add_argument("--marker", default=None,
                    help="marker colour as a data-t role name or #RRGGBB "
                         "(default: the Lead's most saturated fill)")
    ap.add_argument("--classmates", default=None,
                    help="comma-separated class-mate group ids "
                         "(default: all fills outside the Lead)")
    ap.add_argument("--layers", default=None,
                    help='"Name=id1,id2;Name2=id3,..." in cascade order')
    ap.add_argument("--floor", type=float, default=FLOOR_DEFAULT)
    a = ap.parse_args()

    svg = Svg(a.file)
    lead_el = svg.by_id.get(a.lead)
    if lead_el is None:
        print(f"ERROR: no element with id '{a.lead}' in {a.file}")
        return 2

    lead_fills = list(svg.collect_fills(lead_el))
    outside_fills = svg.fills_outside(lead_el)
    if not lead_fills:
        print(f"ERROR: Lead group '{a.lead}' contains no fills")
        return 2

    # --- marker selection -------------------------------------------------
    marker_hex = marker_rgb = marker_role = None
    if a.marker and a.marker.startswith("#"):
        marker_rgb = hex_to_rgb(a.marker)
        marker_hex = a.marker.upper()
    elif a.marker:
        for hx, rgb, role, _ in lead_fills:
            if role == a.marker:
                marker_hex, marker_rgb, marker_role = hx, rgb, role
                break
        if marker_rgb is None:
            print(f"ERROR: no fill with role '{a.marker}' inside the Lead group")
            return 2
    else:
        best = max(lead_fills, key=lambda f: saturation(f[1]))
        marker_hex, marker_rgb, marker_role = best[0], best[1], best[2]
    marker_desc = marker_hex + (f" (role {marker_role})" if marker_role else "")
    if not a.marker:
        marker_desc += " [heuristic: most saturated Lead fill]"

    print(f"prominence audit {a.file}")
    print(f"lead: {a.lead}   marker: {marker_desc}   sat {saturation(marker_rgb):.2f}"
          f"   floor {a.floor:.2f}")
    if not svg.has_roles:
        print("note: file carries no data-t roles; line/paper structural "
              "exclusion not applied")

    # --- (a) reserved-hue audit -------------------------------------------
    outside_hexes = {f[0] for f in outside_fills}
    print("lead fills (occurs outside the Lead group?):")
    seen_hex = set()
    for hx, rgb, role, _ in lead_fills:
        if hx in seen_hex:
            continue
        seen_hex.add(hx)
        print(f"  {hx}  role {role or '-':12s} outside: "
              f"{'YES' if hx in outside_hexes else 'no'}")
    leak_pool = subject_fills(outside_fills, svg.has_roles)
    leaks = [(hx, pal_dist(marker_rgb, rgb)) for hx, rgb, _, _ in leak_pool
             if pal_dist(marker_rgb, rgb) < a.floor]
    leaks.sort(key=lambda t: t[1])
    if leaks:
        print(f"reserved-hue leak: {len(leaks)} outside fill(s) within "
              f"{a.floor:.2f} of the marker: " +
              ", ".join(f"{hx} ({d:.3f})" for hx, d in leaks[:5]))
    else:
        nearest = min((pal_dist(marker_rgb, rgb) for _, rgb, _, _ in leak_pool),
                      default=None)
        print(f"reserved-hue leak check: PASS (nearest outside subject fill "
              f"at {nearest:.3f})" if nearest is not None else
              "reserved-hue leak check: PASS (no outside subject fills)")

    # --- (b) marker distance to class-mate subject fills -------------------
    if a.classmates:
        cm_fills = []
        for cid in [c.strip() for c in a.classmates.split(",") if c.strip()]:
            el = svg.by_id.get(cid)
            if el is None:
                print(f"ERROR: no element with id '{cid}'")
                return 2
            cm_fills.extend(svg.collect_fills(el))
        cm_label = f"class-mates ({a.classmates})"
    else:
        cm_fills = outside_fills
        cm_label = "all fills outside the Lead"
    cm_subject = subject_fills(cm_fills, svg.has_roles)
    if cm_subject:
        ranked = sorted(((pal_dist(marker_rgb, rgb), hx, role)
                         for hx, rgb, role, _ in cm_subject))
        d_min, hx_min, role_min = ranked[0]
        print(f"marker min distance to {cm_label}: {d_min:.3f} "
              f"(nearest: {hx_min} role {role_min or '-'}) — "
              f"{'PASS' if d_min >= a.floor else 'FAIL'} vs floor {a.floor:.2f}")
    else:
        d_min = None
        print(f"marker min distance to {cm_label}: no subject fills found")

    # --- (c) per-layer detail density --------------------------------------
    if a.layers:
        print("detail density per layer (shapes + subpaths per subject; "
              "<use> weighted by part):")
        means = []
        sector_counts = []
        for chunk in a.layers.split(";"):
            name, _, ids = chunk.partition("=")
            vals = []
            sectors = set()
            for gid in [i.strip() for i in ids.split(",") if i.strip()]:
                el = svg.by_id.get(gid)
                if el is None:
                    print(f"ERROR: no element with id '{gid}'")
                    return 2
                for _, rgb, _, _ in subject_fills(
                        list(svg.collect_fills(el)), svg.has_roles):
                    s = hue_sector(rgb)
                    if s is not None:
                        sectors.add(s)
                d = svg.detail(el)
                uses = svg.use_count(el)
                subs = svg.subpath_count(el)
                # A listed group may BE one subject, a <use> field (subject =
                # the instance), or a subpath field (subject = the subpath
                # silhouette). Density is per subject, so divide by units.
                if uses:
                    units, unit_name = uses, "instance"
                elif subs >= 10 and svg.shape_count(el) * 4 <= subs:
                    # subpath field: a few paths carrying many silhouettes
                    units, unit_name = subs, "subpath"
                else:
                    units, unit_name = 1, "subject"
                vals.append(d / units)
                extra = (f" [{units} {unit_name}s, {d / units:.1f}/{unit_name}]"
                         if units > 1 else "")
                print(f"  {name:10s} {gid:28s} {d}{extra}")
            if vals:
                means.append((name.strip(), sum(vals) / len(vals)))
                sector_counts.append((name.strip(), len(sectors)))
        if len(means) > 1:
            mono = all(means[i][1] >= means[i + 1][1]
                       for i in range(len(means) - 1))
            print("  layer means: " + " -> ".join(
                f"{n} {v:.1f}" for n, v in means) +
                f"  ({'monotone non-increasing' if mono else 'NOT monotone'})")
            print("  hue sectors per layer: " + " -> ".join(
                f"{n} {c}" for n, c in sector_counts))

    failed = bool(leaks) or (d_min is not None and d_min < a.floor)
    print("verdict: " + ("FAIL" if failed else "PASS"))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
