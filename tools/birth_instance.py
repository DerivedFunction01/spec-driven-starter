#!/usr/bin/env python3
"""Birth a fresh instance of this starter at a new home.
Usage: python3 tools/birth_instance.py <dest> [--origin <url>]
Copies the tree without live state (var/, .git, .plans/,
caches); the dest gets a fresh git repository of its own."""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
TOP_EXCLUDES = {".git", "var", ".plans"}
CACHE_EXCLUDES = {"__pycache__", ".pytest_cache", ".ruff_cache",
                  ".mypy_cache"}
FILE_EXCLUDES = {"*.pyc", "*.pyo"}


def _ignore(directory: str, names: list[str]) -> list[str]:
    ignored = []
    for name in names:
        if name in CACHE_EXCLUDES:
            ignored.append(name)
        elif Path(directory) == REPO_ROOT and name in TOP_EXCLUDES:
            ignored.append(name)
        elif any(Path(name).match(pat) for pat in FILE_EXCLUDES):
            ignored.append(name)
    return ignored


def _git(dest: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["git", "-C", str(dest), *args],
                          capture_output=True, text=True)


def _birth_commit(dest: Path) -> str:
    """The first commit, or the reason it was left unmade."""
    identity = _git(dest, "config", "user.email")
    if identity.returncode != 0 or not identity.stdout.strip():
        return "uncommitted (no git identity configured)"
    _git(dest, "add", "-A")
    commit = _git(dest, "commit", "-q", "-m",
                  "birth: fresh instance from the spec-driven starter")
    if commit.returncode != 0:
        return f"uncommitted ({commit.stderr.strip().splitlines()[0]})"
    return "first commit made"


def main(argv: list[str]) -> int:
    origin = None
    if len(argv) == 3 and argv[1] == "--origin":
        origin = argv[2]
        argv = argv[:1]
    if len(argv) != 1:
        print(__doc__)
        return 2
    dest = Path(argv[0]).resolve()
    if dest == REPO_ROOT or REPO_ROOT in dest.parents:
        print(f"refused: {dest} is inside the starter tree")
        return 2
    if dest.exists() and any(dest.iterdir()):
        print(f"refused: {dest} exists and is not empty")
        return 2
    copied = []

    def counting_ignore(directory: str, names: list[str]) -> list[str]:
        ignored = _ignore(directory, names)
        copied.extend(n for n in names if n not in ignored
                      and (Path(directory) / n).is_file())
        return ignored

    shutil.copytree(REPO_ROOT, dest, ignore=counting_ignore,
                    dirs_exist_ok=True)
    init = _git(dest, "init", "-q", "-b", "main")
    if init.returncode != 0:
        print(f"git init failed: {init.stderr.strip()}")
        return 1
    if origin:
        _git(dest, "remote", "add", "origin", origin)
    print(f"instance born: {dest}")
    print(f"  {len(copied)} files copied; excluded: "
          + ", ".join(sorted(TOP_EXCLUDES | CACHE_EXCLUDES)))
    print(f"  git: fresh repository, "
          f"{'origin ' + origin if origin else 'no origin'}, "
          f"{_birth_commit(dest)}")
    print("next: cd there, then python3 tools/apply_flavor.py "
          "<service|tool|full-stack|webapp>")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
