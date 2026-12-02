"""Prose-length scanner: docstring and comment caps.

Python docstrings cap at 4 (module) / 3 (def), comment blocks
at 3; script (TS/JS) blocks cap at 4 (file head) / 3, comment
runs at 3 — tests tighter throughout. EXEMPT: CLI docstrings.
"""

from __future__ import annotations

import ast
import io
import tokenize
from pathlib import Path

from backend.foundation.scanners.base import Finding, Scanner
from backend.foundation.scanners.files import python_files, rel, walk_tracked

MODULE_CAP = 4
DEF_CAP = 3
COMMENT_CAP = 3
TEST_MODULE_CAP = 3
TEST_DEF_CAP = 2
TEST_COMMENT_CAP = 2

SCRIPT_SUFFIXES = (".ts", ".tsx", ".js", ".mjs")
SCRIPT_HEAD_CAP = 4
SCRIPT_BLOCK_CAP = 3
SCRIPT_COMMENT_CAP = 3
TEST_SCRIPT_HEAD_CAP = 3
TEST_SCRIPT_BLOCK_CAP = 2
TEST_SCRIPT_COMMENT_CAP = 2
SCRIPT_EXCLUDED_TREES = ("flavors",)

# path -> reason its module docstring is exempt from the cap.
EXEMPT: dict[str, str] = {
    "check.py": "module docstring is the gate's --help text",
    "tools/apply_flavor.py": "module docstring is the CLI usage text",
}

TEST_PREFIX = "tests/"


def _is_test(relpath: str) -> bool:
    return relpath.startswith(TEST_PREFIX)


def _content_lines(source_lines: list[str], start: int, end: int) -> int:
    span = source_lines[start - 1 : end]
    if len(span) == 1:
        return 1 if span[0].strip().strip('"').strip("'").strip() else 0
    total = 0
    for text in span:
        stripped = text.strip()
        if not stripped:
            continue
        if stripped in {'"""', "'''"}:
            continue
        if stripped.startswith(('"""', "'''")) and stripped.endswith(('"""', "'''")):
            continue
        total += 1
    return total


def _docstring_findings(
    relpath: str, tree: ast.Module, source_lines: list[str]
) -> list[Finding]:
    test = _is_test(relpath)
    module_cap = TEST_MODULE_CAP if test else MODULE_CAP
    def_cap = TEST_DEF_CAP if test else DEF_CAP
    findings: list[Finding] = []
    for node in ast.walk(tree):
        if not isinstance(
            node, (ast.Module, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)
        ):
            continue
        body = getattr(node, "body", None)
        if not body:
            continue
        first = body[0]
        if not (
            isinstance(first, ast.Expr)
            and isinstance(first.value, ast.Constant)
            and isinstance(first.value.value, str)
        ):
            continue
        is_module = isinstance(node, ast.Module)
        if is_module and relpath in EXEMPT:
            continue
        start = first.lineno
        end = first.end_lineno or first.lineno
        count = _content_lines(source_lines, start, end)
        cap = module_cap if is_module else def_cap
        if count <= cap:
            continue
        findings.append(
            Finding(
                scanner="prose_length",
                rule=(
                    "prose_length/module-docstring"
                    if is_module
                    else "prose_length/def-docstring"
                ),
                path=relpath,
                line=start,
                message=(
                    f"docstring is {count} prose lines (cap {cap}); "
                    "keep the conclusion, drop the derivation"
                ),
            )
        )
    return findings


def _comment_runs(source: str, source_lines: list[str]) -> list[tuple[int, int]]:
    standalone: list[int] = []
    try:
        tokens = tokenize.generate_tokens(io.StringIO(source).readline)
        for token in tokens:
            if token.type != tokenize.COMMENT:
                continue
            row, col = token.start
            if source_lines[row - 1][:col].strip():
                continue  # trailing comment: counts alone, never joins
            standalone.append(row)
    except (tokenize.TokenError, IndentationError, SyntaxError):
        return []
    runs: list[tuple[int, int]] = []
    for line in standalone:
        if runs and line == runs[-1][0] + runs[-1][1]:
            first, count = runs[-1]
            runs[-1] = (first, count + 1)
        else:
            runs.append((line, 1))
    return runs


def _scan_file(root: Path, path: Path) -> list[Finding]:
    relpath = rel(root, path)
    try:
        source = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return []
    source_lines = source.splitlines()
    findings: list[Finding] = []
    try:
        tree = ast.parse(source)
    except SyntaxError:
        tree = None
    if tree is not None:
        findings.extend(_docstring_findings(relpath, tree, source_lines))
    cap = TEST_COMMENT_CAP if _is_test(relpath) else COMMENT_CAP
    for line, count in _comment_runs(source, source_lines):
        if count > cap:
            findings.append(
                Finding(
                    scanner="prose_length",
                    rule="prose_length/comment-block",
                    path=relpath,
                    line=line,
                    message=(
                        f"comment block is {count} lines (cap {cap}); "
                        "keep the constraint, delete the narration"
                    ),
                )
            )
    return findings


def _is_script_test(relpath: str) -> bool:
    parts = relpath.split("/")
    return "tests" in parts or any(
        part.endswith((".test.ts", ".test.tsx", ".spec.ts", ".spec.tsx"))
        for part in parts
    )


def _script_comments(source: str) -> list[tuple[str, int, int, bool]]:
    """Comment units of a script source: (kind, start line, prose
    lines, at head). Strings and template literals are skipped;
    a regex literal containing // is the known misread."""
    units: list[tuple[str, int, int, bool]] = []
    i, n, line = 0, len(source), 1
    seen_code = False
    head_open = True
    line_start = 0  # index just past the last newline

    def note(kind: str, start: int, prose: int) -> None:
        nonlocal head_open
        at_head = head_open and not seen_code
        units.append((kind, start, prose, at_head))
        head_open = False

    while i < n:
        ch = source[i]
        if ch == "\n":
            line += 1
            i += 1
            line_start = i
            continue
        if ch in "'\"`":
            seen_code = True
            quote = ch
            i += 1
            depth = 0
            while i < n:
                c = source[i]
                if c == "\n":
                    line += 1
                    line_start = i + 1
                    i += 1
                    if quote != "`":
                        break  # a raw newline ends a quoted string;
                    continue  # an apostrophe in JSX text is not one
                if c == "\\":
                    i += 2
                    continue
                if quote == "`" and c == "$" and source[i + 1 : i + 2] == "{":
                    depth += 1
                    i += 2
                    continue
                if quote == "`" and depth and c == "}":
                    depth -= 1
                    i += 1
                    continue
                if c == quote and not depth:
                    i += 1
                    break
                i += 1
            continue
        if ch == "/" and source[i + 1 : i + 2] == "/":
            start = line
            standalone = not source[line_start:i].strip()
            end = source.find("\n", i)
            if end == -1:
                end = n
            if standalone:
                note("line", start, 1)
            i = end
            continue
        if ch == "/" and source[i + 1 : i + 2] == "*":
            start = line
            close = source.find("*/", i + 2)
            if close == -1:
                close = n - 2
            inner = source[i + 2 : close]
            prose = 0
            for text in inner.split("\n"):
                if text.strip().strip("*").strip():
                    prose += 1
            line += source[i : close + 2].count("\n")
            note("block", start, prose)
            i = close + 2
            line_start = source.rfind("\n", 0, i) + 1
            continue
        if not ch.isspace():
            seen_code = True
        i += 1
    return units


def _scan_script_file(root: Path, path: Path) -> list[Finding]:
    relpath = rel(root, path)
    try:
        source = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return []
    test = _is_script_test(relpath)
    head_cap = TEST_SCRIPT_HEAD_CAP if test else SCRIPT_HEAD_CAP
    block_cap = TEST_SCRIPT_BLOCK_CAP if test else SCRIPT_BLOCK_CAP
    comment_cap = TEST_SCRIPT_COMMENT_CAP if test else SCRIPT_COMMENT_CAP
    findings: list[Finding] = []
    run_start, run_len, run_head = 0, 0, False

    def flush_run() -> None:
        nonlocal run_start, run_len, run_head
        cap = head_cap if run_head else comment_cap
        if run_len > cap:
            findings.append(
                Finding(
                    scanner="prose_length",
                    rule="prose_length/script-comment",
                    path=relpath,
                    line=run_start,
                    message=(
                        f"comment run is {run_len} lines (cap {cap}); "
                        "keep the constraint, delete the narration"
                    ),
                )
            )
        run_start, run_len, run_head = 0, 0, False

    for kind, start, prose, at_head in _script_comments(source):
        if kind == "line":
            if run_len and start == run_start + run_len:
                run_len += 1
            else:
                flush_run()
                run_start, run_len, run_head = start, 1, at_head
            continue
        flush_run()
        cap = head_cap if at_head else block_cap
        if prose > cap:
            findings.append(
                Finding(
                    scanner="prose_length",
                    rule="prose_length/script-block",
                    path=relpath,
                    line=start,
                    message=(
                        f"comment block is {prose} prose lines (cap {cap}); "
                        "keep the conclusion, drop the derivation"
                    ),
                )
            )
    flush_run()
    return findings


def _script_files(root: Path) -> list[Path]:
    found: list[Path] = []
    for path in walk_tracked(root, SCRIPT_SUFFIXES):
        parts = path.relative_to(root).parts
        if parts and parts[0] in SCRIPT_EXCLUDED_TREES and "files" in parts:
            continue
        found.append(path)
    return found


def scan(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    for path in python_files(root):
        findings.extend(_scan_file(root, path))
    for path in _script_files(root):
        findings.extend(_scan_script_file(root, path))
    return findings


SCANNER = Scanner(
    name="prose_length",
    description="docstring and comment length caps (prose discipline)",
    run=scan,
)
