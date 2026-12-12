#!/usr/bin/env python3
"""Render the harness docs' generated sections from the bindings.

Usage: python3 tools/render_harness.py [--apply]

Default reports drift (exit 1 when a rendered section differs from its
binding); --apply writes the rendered sections in place.
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT))

from backend.foundation.harness_render import rendered_documents  # noqa: E402


def main(argv: list[str]) -> int:
    if argv not in ([], ["--apply"]):
        print(__doc__)
        return 2
    apply_mode = bool(argv)
    problems = 0
    for relpath, current, rendered in rendered_documents(REPO_ROOT):
        if rendered is None:
            print(f"missing-markers {relpath}")
            problems += 1
        elif rendered == current:
            print(f"ok {relpath}")
        elif apply_mode:
            (REPO_ROOT / relpath).write_text(rendered, encoding="utf-8")
            print(f"rendered {relpath}")
        else:
            print(f"drift {relpath}")
            problems += 1
    return 1 if problems else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
