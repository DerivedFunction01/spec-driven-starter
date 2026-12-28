"""Path-discipline scanner: path derivation has one spine.

Text-level scan: root climbs, cwd roots, hardcoded home
roots, and hardcoded PATH literals in shell outside the
paths spine are findings.
"""

from __future__ import annotations

import re
from pathlib import Path

from backend.foundation.scanners.base import (
    SEVERITY_NOTICE,
    Finding,
    Scanner,
)
from backend.foundation.scanners.files import python_files, rel, walk_tracked

EXCLUDED_PATH = "backend/foundation/scanners/structure/path_discipline.py"
EXCLUDED_PREFIX = "tests/scanners/structure/test_scanner_path_discipline"
# Test trees are the standing declaration (fixture location
# derivation), so the tests/ tree is out of scope entirely.
TEST_PREFIX = "tests/"

CLIMB_PARENTS = re.compile(r"__file__[^\n]*\.parents\[\s*[1-9]")
CLIMB_PARENT_CHAIN = re.compile(r"__file__[^\n]*\.parent\.parent")
DIRNAME = re.compile(r"dirname\s*\(")
JOIN_SEGMENT = re.compile(r"[\"']\.\.[\"']")
CWD_ROOT = re.compile(r"os\.getcwd\(\)|Path\.cwd\(\)")
HARDCODED_ROOT = re.compile(r"[\"']" + "/home/")
PATH_ASSIGN = re.compile(r"^\s*(?:export\s+)?PATH\s*=\s*(\"[^\"]*\"|'[^']*'|\S+)")

PATHS_MODULE_NAMES = ("paths.py", "paths.sh")

# Declared derivations, in the leg's declaration form:
# {path, kind}. A declared finding prints as a notice with
# its kind and never fails the gate.

# A "skill:" path matches wherever a "skills" segment
# anchors its tail, flat or under one group segment:
# one declaration covers every layout the skill lands in.
EXCEPTIONS: tuple[dict[str, str], ...] = (
    {
        "path": "backend/foundation/settings.py",
        "kind": "the settings seam: the starter's one root "
        "derivation until a paths spine module exists",
    },
    {
        "path": "backend/foundation/checks/runner.py",
        "kind": "the gate harness's own repo-root derivation",
    },
    {
        "path": "backend/foundation/scanners/content/portability.py",
        "kind": "the portability scanner: its home-anchor "
        "literals are pattern data, not a derivation",
    },
    {
        "path": "connector/register_caller.py",
        "kind": "standalone connector entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/apply_flavor.py",
        "kind": "standalone flavor entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/install_skills.py",
        "kind": "standalone skill-install entry: derives its repo "
        "root to import the binding loader before any spine is importable",
    },
    {
        "path": "tools/render_harness.py",
        "kind": "standalone harness-render entry: derives its repo "
        "root to import the binding loader before any spine is importable",
    },
    {
        "path": "tools/sync_spec_files.py",
        "kind": "standalone spec-sync entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/instance_check.py",
        "kind": "standalone instance-check entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/layout_check.py",
        "kind": "standalone layout-check entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/layer_balance.py",
        "kind": "standalone layer-balance entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "skill:ppt_design/repair_pptx.py",
        "kind": "standalone skill script: derives its repo "
        "root to load the unified argv contract by location; "
        "a skill carried across repos has no spine to import",
    },
    {
        "path": "tools/birth_instance.py",
        "kind": "standalone birth entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "tools/register_instance.py",
        "kind": "standalone registration entry: derives its repo "
        "root before any spine is importable",
    },
    {
        "path": "skill:svg_graphics/tools/compare_render.py",
        "kind": "standalone skill tool: derives its skill root "
        "to locate the sibling references/themes.json; a skill "
        "carried across repos has no spine to import",
    },
    {
        "path": "skill:svg_graphics/tools/compile_theme.py",
        "kind": "standalone skill tool: derives its skill root "
        "to locate the sibling references/themes.json; a skill "
        "carried across repos has no spine to import",
    },
    {
        "path": "skill:svg_graphics/tools/render_ladder.py",
        "kind": "standalone skill tool: derives its skill root "
        "to locate the sibling references/themes.json; a skill "
        "carried across repos has no spine to import",
    },
    {
        "path": "packs/common/tools/generate_fasteners.py",
        "kind": "standalone pack tool: a deterministic generator "
        "locating its own pack root from its file path when no "
        "explicit root is passed; it runs from its pack home "
        "against its own pack (a downstream carrier path, "
        "declared here for the bundle this data ships in)",
    },
    {
        "path": "dist-hosted/packs/common/tools/generate_fasteners.py",
        "kind": "standalone pack tool: the generator's whole-pack "
        "dist-hosted mirror, byte-mirrored under the pack mirror "
        "discipline; the same self-location declaration",
    },
)


def _references_paths_module(text: str) -> bool:
    return "paths.py" in text or "paths.sh" in text


def _scan_text(text: str) -> list[tuple[int, str]]:
    rows: list[tuple[int, str]] = []
    lines = text.splitlines()
    for i, line in enumerate(lines):
        ctx = lines[i - 1] + "\n" + line if i else line
        lineno = i + 1
        if _references_paths_module(ctx):
            pass
        elif "__file__" in ctx and (
            CLIMB_PARENTS.search(ctx)
            or CLIMB_PARENT_CHAIN.search(ctx)
            or len(DIRNAME.findall(ctx)) >= 2
            or (JOIN_SEGMENT.search(line) and ("__file__" in ctx or "dirname" in ctx))
        ):
            rows.append((lineno, "root-climb"))
            continue
        if CWD_ROOT.search(line):
            rows.append((lineno, "cwd-root"))
        elif HARDCODED_ROOT.search(line):
            rows.append((lineno, "hardcoded-root"))
    return rows


def _scan_shell_text(text: str) -> list[tuple[int, str]]:
    """Hardcoded PATH literals: an assignment restating PATH
    from literals alone, never referencing the inherited one."""
    rows: list[tuple[int, str]] = []
    for i, line in enumerate(text.splitlines()):
        match = PATH_ASSIGN.match(line)
        if match and "$PATH" not in match.group(1) and "${PATH}" not in match.group(1):
            rows.append((i + 1, "hardcoded-path"))
    return rows


def _decl_matches(decl: dict[str, str], relpath: str) -> bool:
    path = decl["path"]
    if path.startswith("skill:"):
        tail = path[len("skill:") :].split("/")
        segs = relpath.split("/")
        for i, seg in enumerate(segs):
            if seg != "skills":
                continue
            rest = segs[i + 1 :]
            if rest == tail or (len(rest) == len(tail) + 1 and rest[1:] == tail):
                return True
        return False
    if path.endswith("/**"):
        prefix = path[:-3]
        return relpath == prefix or relpath.startswith(prefix + "/")
    return relpath == path


def _declared_kind(relpath: str) -> str | None:
    for decl in EXCEPTIONS:
        if _decl_matches(decl, relpath):
            return decl["kind"]
    return None


def _error_message(finding_kind: str) -> str:
    if finding_kind == "hardcoded-path":
        return (
            "hardcoded PATH assignment literal outside the shared "
            "environment anchor; source the anchor (paths.sh), or "
            "declare the file in the scanner's exception data"
        )
    return (
        f"{finding_kind} derivation outside a paths "
        "module; derive it in the paths spine, or "
        "declare it in the scanner's exception data"
    )


def scan(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    found_in: dict[str, list[str]] = {}
    scanned: set[str] = set()

    def record(relpath: str, rows: list[tuple[int, str]]) -> None:
        kind = _declared_kind(relpath)
        for lineno, finding_kind in rows:
            found_in.setdefault(relpath, []).append(finding_kind)
            if kind is None:
                findings.append(
                    Finding(
                        scanner="path_discipline",
                        rule=f"path-discipline/{finding_kind}",
                        path=relpath,
                        line=lineno,
                        message=_error_message(finding_kind),
                    )
                )
            else:
                findings.append(
                    Finding(
                        scanner="path_discipline",
                        rule=f"path-discipline/{finding_kind}",
                        path=relpath,
                        line=lineno,
                        message=f"declared derivation: {kind}",
                        severity=SEVERITY_NOTICE,
                    )
                )

    for path in python_files(root):
        relpath = rel(root, path)
        if relpath == EXCLUDED_PATH or relpath.startswith(EXCLUDED_PREFIX):
            continue
        if relpath.startswith(TEST_PREFIX):
            continue
        if relpath.rsplit("/", 1)[-1] in PATHS_MODULE_NAMES:
            continue
        scanned.add(relpath)
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        record(relpath, _scan_text(text))
    for path in walk_tracked(root, (".sh",)):
        relpath = rel(root, path)
        if relpath.startswith(TEST_PREFIX):
            continue
        if relpath.rsplit("/", 1)[-1] in PATHS_MODULE_NAMES:
            continue
        scanned.add(relpath)
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        record(relpath, _scan_shell_text(text))
    for decl in EXCEPTIONS:
        covered = [relpath for relpath in scanned if _decl_matches(decl, relpath)]
        if covered and not any(found_in.get(relpath) for relpath in covered):
            findings.append(
                Finding(
                    scanner="path_discipline",
                    rule="path-discipline/stale-exception",
                    path=decl["path"],
                    line=None,
                    message=(
                        "a declared exception no longer carries its "
                        "pattern; remove or re-argue it in the "
                        "scanner's exception data"
                    ),
                )
            )
    return findings


SCANNER = Scanner(
    name="path_discipline",
    description="path derivations live in the one paths spine",
    run=scan,
)
