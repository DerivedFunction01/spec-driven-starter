#!/usr/bin/env python3
"""Install the repo's skills in one harness's skill format.

Usage: python3 tools/install_skills.py --harness <id> [--dest <dir>]
Default destination: var/harness/<id>/skills; a repo path outside var/ is refused.
Skills under harness/<id>/skills/ install alongside the repo's, in the same format.
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))

from backend.foundation.harness_bindings import (  # noqa: E402
    BINDING_FILE,
    HARNESS_DIR,
    BindingError,
    load_binding,
    load_vocabulary,
    validate_binding,
)

SKILLS_DIR = REPO_ROOT / "skills"
UNTRACKED_DIR = REPO_ROOT / "var"
SKIP_PARTS = {"__pycache__"}
FRONTMATTER_KEYS = ("name", "description")


def parse_manifest(text: str) -> dict[str, str]:
    """Flat ``key: value`` pairs of a skill.yaml; quoted scalars unquoted."""
    values: dict[str, str] = {}
    for line in text.splitlines():
        if not line.strip() or line.lstrip().startswith("#") or ":" not in line:
            continue
        key, _, raw = line.partition(":")
        raw = raw.strip()
        if raw.startswith('"') and raw.endswith('"') and len(raw) > 1:
            raw = json.loads(raw)
        elif raw.startswith("'") and raw.endswith("'") and len(raw) > 1:
            raw = raw[1:-1].replace("''", "'")
        values[key.strip()] = raw
    return values


def frontmatter(manifest: dict[str, str]) -> str:
    lines = ["---"]
    lines.extend(f"{key}: {json.dumps(manifest[key])}" for key in FRONTMATTER_KEYS)
    lines.append("---")
    return "\n".join(lines) + "\n"


def _files(skill: Path) -> list[Path]:
    return sorted(
        path
        for path in skill.rglob("*")
        if path.is_file() and not SKIP_PARTS & set(path.relative_to(skill).parts)
    )


def install_skill(skill: Path, target: Path, skill_format: str) -> None:
    manifest_path = skill / "skill.yaml"
    for path in _files(skill):
        relpath = path.relative_to(skill)
        dest = target / relpath
        if skill_format == "frontmatter" and relpath.as_posix() == "skill.yaml":
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        if skill_format == "frontmatter" and relpath.as_posix() == "SKILL.md":
            manifest = parse_manifest(manifest_path.read_text(encoding="utf-8"))
            body = path.read_text(encoding="utf-8")
            dest.write_text(frontmatter(manifest) + body, encoding="utf-8")
        else:
            shutil.copyfile(path, dest)


def _refused(dest: Path) -> bool:
    inside_repo = dest == REPO_ROOT or REPO_ROOT in dest.parents
    inside_untracked = dest == UNTRACKED_DIR or UNTRACKED_DIR in dest.parents
    return inside_repo and not inside_untracked


def _args(argv: list[str]) -> tuple[str, Path] | None:
    if len(argv) not in (2, 4) or argv[0] != "--harness":
        return None
    harness = argv[1]
    if len(argv) == 4:
        if argv[2] != "--dest":
            return None
        return harness, Path(argv[3]).resolve()
    return harness, UNTRACKED_DIR / HARNESS_DIR / harness / "skills"


def main(argv: list[str]) -> int:
    parsed = _args(argv)
    if parsed is None:
        print(__doc__)
        return 2
    harness, dest = parsed
    if _refused(dest):
        print(f"refused: {dest} is inside the repo outside var/")
        return 2
    try:
        binding = load_binding(REPO_ROOT / HARNESS_DIR / harness / BINDING_FILE)
        problems = validate_binding(binding, load_vocabulary(REPO_ROOT))
    except BindingError as exc:
        problems = [str(exc)]
    if problems:
        for problem in problems:
            print(f"invalid binding {harness}: {problem}")
        return 1
    harness_skills_dir = REPO_ROOT / HARNESS_DIR / harness / "skills"
    skills = sorted(path.parent for path in SKILLS_DIR.glob("*/SKILL.md"))
    skills += sorted(path.parent for path in harness_skills_dir.glob("*/SKILL.md"))
    for skill in skills:
        install_skill(skill, dest / skill.name, binding["skill_format"])
        print(f"installed {skill.name}")
    print(f"{len(skills)} skill(s) installed to {dest} ({binding['skill_format']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
