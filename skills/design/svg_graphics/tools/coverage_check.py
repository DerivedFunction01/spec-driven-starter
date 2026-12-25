#!/usr/bin/env python3
"""Two-way coverage check: decomposition inventory <-> SVG group ids. Usage: coverage_check.py <inventory.txt> <file.svg>
Inventory: one group id per line; blank lines and '#' comments ignored; extra fields after the id ignored. Reports, exiting non-zero if any exist: inventory ids missing from the SVG, SVG ids absent from the inventory, <use> hrefs not resolving in-file, duplicate inventory ids."""
import argparse, sys
import xml.etree.ElementTree as ET
from pathlib import Path

def local(t): return t.rsplit("}", 1)[-1]

def read_inventory(path):
    ids = []
    for line in Path(path).read_text().splitlines():
        line = line.split("#", 1)[0].strip()
        if line: ids.append(line.split()[0])
    return ids

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("inventory"); ap.add_argument("file")
    a = ap.parse_args()
    inv = read_inventory(a.inventory)
    inv_set = set(inv)
    root = ET.fromstring(Path(a.file).read_text())
    svg_ids = []; uses = []
    for el in root.iter():
        if el.get("id"): svg_ids.append(el.get("id"))
        if local(el.tag) == "use":
            href = el.get("href") or el.get("{http://www.w3.org/1999/xlink}href")
            if href: uses.append(href)
    svg_set = set(svg_ids)
    missing = [i for i in inv if i not in svg_set]
    orphans = [i for i in dict.fromkeys(svg_ids) if i not in inv_set]
    unresolved = sorted({u for u in uses if u.startswith("#") and u[1:] not in svg_set})
    dupes = sorted({i for i in inv if inv.count(i) > 1})
    problems = []
    if missing: problems.append("inventory ids missing from SVG: " + ", ".join(missing))
    if orphans: problems.append("SVG ids not in inventory: " + ", ".join(orphans))
    if unresolved: problems.append("unresolved <use> hrefs: " + ", ".join(unresolved))
    if dupes: problems.append("duplicate inventory ids: " + ", ".join(dupes))
    if problems:
        print(f"FAIL coverage {a.file} vs {a.inventory}\n  " + "\n  ".join(problems))
        sys.exit(1)
    print(f"PASS coverage {a.file}: {len(inv)} inventory ids <-> {len(svg_ids)} SVG ids, "
          f"{len(uses)} uses all resolved")
    sys.exit(0)

if __name__ == "__main__":
    main()
