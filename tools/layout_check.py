#!/usr/bin/env python3
"""Layout check: read a repo's tree at its branch of record and report
where it departs from docs/repo-layout.md. Usage: layout_check.py
(--target NAME | --all | --self | --repo PATH --ref REF --skills a,b
[--gate] [--instance-root ROOT]). Exit 1 when any finding stands."""
from __future__ import annotations

import argparse
import importlib.util
import json
import posixpath
import subprocess
import sys
from pathlib import Path

STARTER = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(STARTER / "tools"))
_spec = importlib.util.spec_from_file_location(
    "sync_spec_files", STARTER / "tools" / "sync_spec_files.py")
_sync = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_sync)


def tree_paths(repo: Path, ref: str, fetch_branch: str | None) -> set[str]:
    if fetch_branch:
        subprocess.run(["git", "fetch", "origin", fetch_branch],
                       cwd=repo, capture_output=True)
    out = subprocess.run(["git", "ls-tree", "-r", "--name-only", ref],
                         cwd=repo, capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(f"cannot read tree at {ref} in {repo}")
    return set(out.stdout.splitlines())


def check_carriage(paths: set[str], carriage: dict,
                   catalog: dict) -> list[str]:
    findings: list[str] = []
    if "AGENTS.md" not in paths:
        findings.append("root-file: AGENTS.md missing at repo root")
    if carriage.get("roles", True) and "docs/roles.md" not in paths:
        findings.append("roles-file: docs/roles.md missing")
    if carriage.get("personas") and "docs/personas.md" not in paths:
        findings.append("personas-file: docs/personas.md missing")
    if carriage.get("loop_flow") and "docs/loop-flow.md" not in paths:
        findings.append("loop-flow-file: docs/loop-flow.md missing")
    root = carriage.get("skill_root", "")
    overrides = carriage.get("skill_dest_overrides", {})
    dests: set[str] = set()
    for name in carriage.get("skills", []):
        entry = catalog[name]
        dest = _sync.skill_dest_dir(name, entry, root, overrides)
        if dest is None:
            findings.append(f"carriage: skill {name} has no destination")
            continue
        dests.add(dest)
        canon_dir = posixpath.dirname(entry[0])
        for rel in entry:
            want = f"{dest}/{rel[len(canon_dir) + 1:]}"
            if want not in paths:
                findings.append(f"skill-missing: {name} at {want}")
    accounted = dests | set(carriage.get("own_skills", []))
    if root:
        for path in sorted(paths):
            if path.startswith(f"{root}/") and path.endswith("/SKILL.md"):
                if posixpath.dirname(path) not in accounted:
                    findings.append(
                        f"unaccounted-skill: {posixpath.dirname(path)}")
    for entry in carriage.get("files", []):
        dest = entry.get("dest", entry["source"])
        if dest not in paths:
            findings.append(f"doc-missing: {dest}")
    if carriage.get("gate"):
        for rel in carriage["gate_catalog"]:
            if rel not in paths:
                findings.append(f"gate-missing: {rel}")
    inst = carriage.get("instance_root")
    if inst:
        if not any(p.startswith(f"{inst}/") for p in paths):
            findings.append(f"instance-form: {inst} absent")
        for path in sorted(paths):
            if path.startswith(f"{inst}/") and path.endswith(".json"):
                stem = posixpath.basename(path)[:-5]
                if stem not in catalog:
                    findings.append(
                        f"instance-form: {path} names no catalogued skill")
    return findings


def carriage_of(reg: dict, target: dict) -> dict:
    return {"skill_root": target.get("skill_root", ""),
            "skill_dest_overrides": target.get("skill_dest_overrides", {}),
            "own_skills": target.get("own_skills", []),
            "skills": target.get("skills", []),
            "files": target.get("files", []),
            "personas": bool(target.get("personas")),
            "loop_flow": bool(target.get("loop_flow")),
            "gate": bool(target.get("gate")),
            "gate_catalog": reg["gate_catalog"],
            "instance_root": target.get("instance_root")}


def report(name: str, findings: list[str]) -> int:
    if not findings:
        print(f"{name}: clean")
        return 0
    print(f"{name}: {len(findings)} finding(s)")
    for finding in findings:
        print(f"  {finding}")
    return 1


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--registry", default=str(
        STARTER / "var" / "config" / "spec-sync.json"))
    ap.add_argument("--target")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--self", dest="self_check", action="store_true")
    ap.add_argument("--repo")
    ap.add_argument("--ref", default="HEAD")
    ap.add_argument("--skills", default="")
    ap.add_argument("--gate", action="store_true")
    ap.add_argument("--instance-root")
    ap.add_argument("--skill-root", default="skills")
    ap.add_argument("--roles", action="store_true")
    ap.add_argument("--personas", action="store_true")
    ap.add_argument("--loop-flow", action="store_true")
    args = ap.parse_args()
    reg = json.loads(Path(args.registry).read_text())
    catalog = reg["skill_catalog"]
    rc = 0
    if args.self_check:
        paths = tree_paths(STARTER, "HEAD", None)
        carriage = {"skill_root": "skills", "skills": list(catalog),
                    "files": [], "gate": True,
                    "gate_catalog": reg["gate_catalog"],
                    "instance_root": "docs/instances"}
        return report("starter (self)", check_carriage(paths, carriage,
                                                       catalog))
    if args.repo:
        carriage = {"skill_root": args.skill_root,
                    "skills": [s for s in args.skills.split(",") if s],
                    "files": [], "gate": args.gate,
                    "gate_catalog": reg["gate_catalog"],
                    "instance_root": args.instance_root,
                    "roles": args.roles,
                    "personas": args.personas,
                    "loop_flow": args.loop_flow}
        paths = tree_paths(Path(args.repo), args.ref, None)
        return report(args.repo, check_carriage(paths, carriage, catalog))
    targets = reg["targets"]
    if args.all:
        chosen = targets
    elif args.target:
        chosen = [t for t in targets if t["name"] == args.target]
        if not chosen:
            raise SystemExit(f"no target named {args.target}")
    else:
        ap.error("one of --target, --all, --self, --repo is required")
    for target in chosen:
        branch = target.get("branch", "main")
        paths = tree_paths(Path(target["repo"]), f"origin/{branch}", branch)
        rc |= report(target["name"],
                     check_carriage(paths, carriage_of(reg, target),
                                    catalog))
    return rc


if __name__ == "__main__":
    sys.exit(main())
