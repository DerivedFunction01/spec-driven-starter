#!/usr/bin/env python3
"""Layout check: read a repo's tree at its branch of record and report
where it departs from docs/repo-layout.md; a failed fetch refuses the
read rather than reading a stale tree. Verbs and flags stand in the
--help text. Exit 1 when any finding stands."""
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

PLACES = (("roles", "docs/roles.md", "roles-file"),
          ("personas", "docs/personas.md", "personas-file"),
          ("loop_flow", "docs/loop-flow.md", "loop-flow-file"))


def tree_paths(repo: Path, ref: str, fetch_branch: str | None) -> set[str]:
    if not repo.is_dir():
        raise SystemExit(f"cannot read tree: no repo at {repo}")
    if fetch_branch:
        fetched = subprocess.run(["git", "fetch", "origin", fetch_branch],
                                 cwd=repo, capture_output=True, text=True)
        if fetched.returncode != 0:
            raise SystemExit(
                f"fetch failed for {repo} branch {fetch_branch}; "
                "the read would be stale and is refused")
    out = subprocess.run(["git", "ls-tree", "-r", "--name-only", ref],
                         cwd=repo, capture_output=True, text=True)
    if out.returncode != 0:
        raise SystemExit(f"cannot read tree at {ref} in {repo}")
    return set(out.stdout.splitlines())


def tree_blobs(repo: Path, ref: str, wanted: list[str]) -> dict[str, str]:
    blobs = {}
    for path in wanted:
        out = subprocess.run(["git", "show", f"{ref}:{path}"],
                             cwd=repo, capture_output=True, text=True)
        blobs[path] = out.stdout if out.returncode == 0 else ""
    return blobs


def check_carriage(paths: set[str], carriage: dict,
                   catalog: dict,
                   contents: dict | None = None) -> list[str]:
    findings: list[str] = []
    if "AGENTS.md" not in paths:
        findings.append("root-file: AGENTS.md missing at repo root")
    for key, place, cls in PLACES:
        if carriage.get(key) and place not in paths:
            findings.append(f"{cls}: {place} missing")
    root = carriage.get("skill_root", "")
    overrides = carriage.get("skill_dest_overrides", {})
    consumers = carriage.get("override_consumers", {})
    for name in overrides:
        if name not in consumers:
            findings.append(
                f"carriage: override for {name} declares no consumer")
    dests: set[str] = set()
    for name in carriage.get("skills", []):
        if name not in catalog:
            findings.append(
                f"carriage: skill {name} is not in the catalog")
            continue
        entry = catalog[name]
        dest = _sync.skill_dest_dir(name, entry, root, overrides)
        if dest is None:
            findings.append(f"carriage: skill {name} has no destination")
            continue
        dests.add(dest)
        canon_dir = posixpath.commonpath(entry)
        for rel in entry:
            want = f"{dest}/{rel[len(canon_dir) + 1:]}"
            if want not in paths:
                findings.append(f"skill-missing: {name} at {want}")
    own = carriage.get("own_skills", [])
    for directory in own:
        dests.add(directory)
        if f"{directory}/SKILL.md" not in paths:
            findings.append(
                f"skill-missing: own skill at {directory} lacks SKILL.md")
    accounted = dests | set(own)
    if root:
        for path in sorted(paths):
            if path.startswith(f"{root}/") and path.endswith("/SKILL.md"):
                if posixpath.dirname(path) not in accounted:
                    findings.append(
                        f"unaccounted-skill: {posixpath.dirname(path)}")
    exempt = set(carriage.get("representation_exemptions", []))
    inst_root = carriage.get("instance_root")
    for path in sorted(paths):
        base = posixpath.basename(path).lower()
        if path in exempt:
            continue
        if inst_root and path.startswith(f"{inst_root}/"):
            continue
        if any(path.startswith(f"{d}/") for d in accounted):
            continue
        if path.startswith("archive/"):
            continue
        if base == "task.md":
            if path.startswith("tasks/"):
                if path.count("/") != 2:
                    findings.append(
                        f"task-form: {path} is not at a task folder's "
                        "own level")
            else:
                findings.append(f"unaccounted-representation: {path}")
            continue
        if not path.endswith(".md"):
            continue
        if "persona" in base and path != "docs/personas.md":
            findings.append(f"unaccounted-representation: {path}")
        elif ("loop" in base or "workflow" in base) and \
                path != "docs/loop-flow.md":
            findings.append(f"unaccounted-representation: {path}")
    for entry in carriage.get("files", []):
        dest = entry.get("dest", entry["source"])
        if dest not in paths:
            findings.append(f"doc-missing: {dest}")
    if carriage.get("gate"):
        for rel in carriage["gate_catalog"]:
            if rel not in paths:
                findings.append(f"gate-missing: {rel}")
    if carriage.get("tasks"):
        folders = {p.split("/")[1] for p in paths
                   if p.startswith("tasks/") and p.count("/") >= 2}
        if not folders:
            findings.append("task-form: tasks/ absent")
        for folder in sorted(folders):
            if f"tasks/{folder}/TASK.md" not in paths:
                findings.append(
                    f"task-form: tasks/{folder} lacks TASK.md")
    inst = carriage.get("instance_root")
    if inst:
        if not any(p.startswith(f"{inst}/") for p in paths):
            findings.append(f"instance-form: {inst} absent")
        declared = carriage.get("instance_extensions")
        declared_stands = declared is not None
        if not declared_stands:
            findings.append(
                "instance-form: instance_extensions undeclared; the "
                "area's obligation is not determinable from the entry")
            declared = []
        for skill in declared:
            if f"{inst}/{skill}.json" not in paths:
                findings.append(
                    f"instance-form: declared spec absent: "
                    f"{inst}/{skill}.json")
        for path in sorted(paths):
            if path.startswith(f"{inst}/") and path.endswith(".json"):
                if contents is not None:
                    try:
                        parsed = json.loads(contents.get(path, ""))
                    except json.JSONDecodeError:
                        parsed = None
                    if not isinstance(parsed, list):
                        continue
                stem = posixpath.basename(path)[:-5]
                if stem not in catalog:
                    findings.append(
                        f"instance-form: {path} names no catalogued skill")
                elif declared_stands and stem not in declared:
                    findings.append(
                        f"instance-form: undeclared spec stands: {path}")
    return findings


def carriage_of(reg: dict, target: dict) -> dict:
    return {"skill_root": target.get("skill_root", ""),
            "skill_dest_overrides": target.get("skill_dest_overrides", {}),
            "override_consumers": target.get("override_consumers", {}),
            "own_skills": target.get("own_skills", []),
            "representation_exemptions":
                target.get("representation_exemptions", []),
            "skills": target.get("skills", []),
            "files": target.get("files", []),
            "gate": bool(target.get("gate")),
            "gate_catalog": reg["gate_catalog"],
            "instance_root": target.get("instance_root"),
            "roles": target.get("roles", True),
            "personas": target.get("personas", True),
            "loop_flow": target.get("loop_flow", True),
            "tasks": target.get("tasks", False),
            "gate_delta": target.get("gate_delta"),
            "vendored": target.get("vendored", False),
            "instance_extensions": target.get("instance_extensions")}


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
    ap.add_argument("--instance-extensions",
                    help="comma-separated skill names")
    ap.add_argument("--skill-root", default="skills")
    ap.add_argument("--roles", action="store_true")
    ap.add_argument("--personas", action="store_true")
    ap.add_argument("--loop-flow", action="store_true")
    ap.add_argument("--tasks", action="store_true")
    args = ap.parse_args()
    reg = json.loads(Path(args.registry).read_text())
    catalog = reg["skill_catalog"]
    rc = 0
    if args.self_check:
        paths = tree_paths(STARTER, "HEAD", None)
        carriage = {"skill_root": "skills", "skills": list(catalog),
                    "files": [], "gate": True,
                    "gate_catalog": reg["gate_catalog"],
                    "instance_root": "docs/instances",
                    "roles": True, "personas": True, "loop_flow": True,
                    "tasks": False,
                    "instance_extensions": ["adversarial_challenger"]}
        wanted = [p for p in paths if p.startswith("docs/instances/")
                  and p.endswith(".json")]
        return report("starter (self)", check_carriage(
            paths, carriage, catalog, tree_blobs(STARTER, "HEAD", wanted)))
    if args.repo:
        carriage = {"skill_root": args.skill_root,
                    "skills": [s for s in args.skills.split(",") if s],
                    "files": [], "gate": args.gate,
                    "gate_catalog": reg["gate_catalog"],
                    "instance_root": args.instance_root,
                    "instance_extensions": (
                        args.instance_extensions.split(",")
                        if args.instance_extensions else None),
                    "roles": args.roles,
                    "personas": args.personas,
                    "loop_flow": args.loop_flow,
                    "tasks": args.tasks}
        paths = tree_paths(Path(args.repo), args.ref, None)
        wanted = [p for p in paths
                  if args.instance_root
                  and p.startswith(f"{args.instance_root}/")
                  and p.endswith(".json")]
        return report(args.repo, check_carriage(
            paths, carriage, catalog,
            tree_blobs(Path(args.repo), args.ref, wanted)))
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
        ref = f"origin/{branch}"
        paths = tree_paths(Path(target["repo"]), ref, branch)
        inst = target.get("instance_root")
        wanted = [p for p in paths if inst
                  and p.startswith(f"{inst}/") and p.endswith(".json")]
        contents = tree_blobs(Path(target["repo"]), ref, wanted)
        rc |= report(target["name"],
                     check_carriage(paths, carriage_of(reg, target),
                                    catalog, contents))
    return rc


if __name__ == "__main__":
    sys.exit(main())
