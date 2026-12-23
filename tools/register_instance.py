#!/usr/bin/env python3
"""Register an instance as a carrier in the sync registry.
Usage: python3 tools/register_instance.py --repo <instance>
Options: --name, --skills a,b,c, --skill-root, --registry.
Defaults: directory name, full catalog, skills/ root."""

from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from types import ModuleType

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_REGISTRY = REPO_ROOT / "var" / "config" / "spec-sync.json"


def _load_sync() -> ModuleType:
    """The sync tool's module, for its registry expansion check."""
    home = Path(__file__).resolve().parent / "sync_spec_files.py"
    spec = importlib.util.spec_from_file_location("sync_spec_files", home)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _args(argv: list[str]) -> dict | None:
    parsed: dict = {"skills": None, "skill_root": "skills",
                    "registry": DEFAULT_REGISTRY}
    rest = list(argv)
    while rest:
        flag = rest.pop(0)
        if flag not in ("--repo", "--name", "--skills",
                        "--skill-root", "--registry") or not rest:
            return None
        value = rest.pop(0)
        if flag == "--repo":
            parsed["repo"] = Path(value).resolve()
        elif flag == "--name":
            parsed["name"] = value
        elif flag == "--skills":
            parsed["skills"] = [s.strip() for s in value.split(",")
                                if s.strip()]
        elif flag == "--skill-root":
            parsed["skill_root"] = value
        else:
            parsed["registry"] = Path(value).resolve()
    return parsed if "repo" in parsed else None


def main(argv: list[str]) -> int:
    parsed = _args(argv)
    if parsed is None:
        print(__doc__)
        return 2
    repo = parsed["repo"]
    registry_path = parsed["registry"]
    if not repo.is_dir():
        print(f"refused: no such instance directory: {repo}")
        return 2
    if not registry_path.is_file():
        print(f"refused: registry not found: {registry_path}")
        return 2
    registry = json.loads(registry_path.read_text(encoding="utf-8"))
    catalog = registry.get("skill_catalog", {})
    skills = parsed["skills"] or sorted(catalog)
    unknown = [name for name in skills if name not in catalog]
    if unknown:
        print(f"refused: not in the catalog: {', '.join(unknown)}")
        return 2
    entry = {"name": parsed.get("name", repo.name), "repo": str(repo),
             "skill_root": parsed["skill_root"], "skills": skills,
             "files": []}
    targets = registry.setdefault("targets", [])
    replaced = None
    for index, target in enumerate(targets):
        if target["name"] == entry["name"] or \
                Path(target["repo"]) == repo:
            replaced = target["name"]
            targets[index] = entry
            break
    if replaced is None:
        targets.append(entry)
    _, problems = _load_sync().expand_targets(registry)
    own = [p for p in problems if f"{entry['name']}:" in p]
    if own:
        for problem in own:
            print(f"invalid: {problem}")
        return 1
    registry_path.write_text(json.dumps(registry, indent=1) + "\n",
                             encoding="utf-8")
    verb = f"updated (replaced {replaced})" if replaced else "registered"
    print(f"{verb}: {entry['name']} -> {repo}")
    print(f"  {len(skills)} skill(s) at {entry['skill_root']}/; "
          f"registry now carries {len(targets)} target(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
