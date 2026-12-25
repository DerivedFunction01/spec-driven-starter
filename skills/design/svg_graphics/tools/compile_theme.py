#!/usr/bin/env python3
"""Compile a source SVG to a target theme's static hexes. Usage: compile_theme.py <source.svg> <theme-name> <out.svg> [--themes themes.json]
data-t="role" sets both fill and stroke; data-t-fill / data-t-stroke set them separately. Role lookup: theme table first, then the shared "stable" table (subject colours identical in every theme, never following the deck accent)."""
import argparse, json, sys
import xml.etree.ElementTree as ET
from pathlib import Path

ET.register_namespace("", "http://www.w3.org/2000/svg")

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("source"); ap.add_argument("theme"); ap.add_argument("out")
    ap.add_argument("--themes", default=None)
    a = ap.parse_args()
    tpath = Path(a.themes) if a.themes else Path(__file__).parent.parent / "references" / "themes.json"
    themes = json.loads(Path(tpath).read_text())
    if a.theme not in themes:
        print(f"unknown theme {a.theme}; known: {', '.join(k for k in themes if k != 'stable')}"); sys.exit(1)
    stable = themes.get("stable", {})
    table = dict(stable); table.update(themes[a.theme])  # theme wins on collision
    tree = ET.parse(a.source); root = tree.getroot()
    changed = 0; missing = set()
    for el in root.iter():
        for kind, attr in (("fill", "data-t-fill"), ("stroke", "data-t-stroke")):
            role = el.get(attr) or el.get("data-t")
            if role and el.get(kind) not in (None, "none"):
                if role not in table: missing.add(role); continue
                el.set(kind, table[role]); changed += 1
    if missing: print(f"WARNING roles missing from theme {a.theme}: {sorted(missing)}")
    tree.write(a.out, xml_declaration=True, encoding="unicode")
    print(f"compiled {a.source} -> {a.out} theme={a.theme} values={changed}")

if __name__ == "__main__":
    main()
