"""Skill-form scanner: skill files state the present only.

Flags dates, changelog headings, superseded-rule language, provenance
tags, environment-binding shapes, and missing temporal contracts.
"""

from __future__ import annotations

import re
from pathlib import Path

from backend.foundation.harness_bindings import load_bindings, token_patterns
from backend.foundation.scanners.base import Finding, Scanner
from backend.foundation.scanners.content.living_dates import DATE_LEGS
from backend.foundation.scanners.files import rel, walk_files

SKILLS_DIR = "skills"
DOC_SUFFIX = ".md"

# The living-dates legs, imported from their home: the same
# recognizers, scoped to skill prose. Code spans and fenced
# blocks are masked first, so a date held as data passes.
DATE_RULES: tuple[tuple[str, re.Pattern[str]], ...] = tuple(
    (rule.replace("living-dates/", "skill-form/"), pattern)
    for rule, pattern in DATE_LEGS
)

HEADING_RE = re.compile(r"^#{1,6}\s+(.*?)\s*$")

# Changelog leg, headings only: body prose prescribing a
# changelog for another artifact is content, not the skill's
# own log, and passes.
CHANGELOG_HEADING_RE = re.compile(
    r"\b(changelog|change log|delta log|revision history|"
    r"version history|history)\b",
    re.IGNORECASE,
)

# The closed set of superseded-rule constructions: phrases
# that narrate a rule change inside the file. Anything outside
# this set is not flagged, however historical it reads.
SUPERSEDED_PHRASES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("formerly", re.compile(r"\bformerly\b", re.IGNORECASE)),
    (
        "previously required",
        re.compile(r"\bpreviously (required|mandated|specified)\b", re.IGNORECASE),
    ),
    (
        "no longer required",
        re.compile(r"\bno longer (required|applies|apply|in force)\b", re.IGNORECASE),
    ),
    (
        "used to require",
        re.compile(r"\bused to (require|mandate|specify)\b", re.IGNORECASE),
    ),
    ("superseded by", re.compile(r"\bsuperseded by\b", re.IGNORECASE)),
    (
        "earlier version",
        re.compile(r"\b(earlier|previous|prior) version\b", re.IGNORECASE),
    ),
)

# The Basis tag forms found in the wild: an attribution
# appended to a rule, sentence-initial or parenthesized.
PROVENANCE_TAG_RES: tuple[re.Pattern[str], ...] = (
    re.compile(r"\bBasis\s*:"),
    re.compile(r"\(\s*Basis\s*:"),
)

# Built-in environment-binding shapes; each harness binding
# adds its declared tokens (binding_patterns). Raw lines are
# read: the shapes live in code spans.
BINDING_SHAPES: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("tool-name", re.compile(r"\bmuse\.[a-z][a-z0-9_]*")),
    (
        "platform-connector label",
        re.compile(r"\(\s*platform connector\s*\)", re.IGNORECASE),
    ),
    (
        "platform name",
        re.compile(r"\b(?:Claude|Cursor|Gemini|Codex|ChatGPT|Copilot|MiniMax)\b"),
    ),
)

DOCS_DIR = "docs"
BINDING_HOME_PART = "harness"
SKILL_FILE = "SKILL.md"

# Temporal-contract leg: the declaration the finalized form
# requires, read from the components the segmenter maps. The
# alias table is the heading forms standing in the tree.
TEMPORAL_TOKEN_RE = re.compile(
    r"Temporal contract: (once-and-done|continuous|mixed by part)\."
)
ROTATION_RE = re.compile(r"\bRotation:\s+\S")
STOPPING_RE = re.compile(r"\bStopping:\s+\S")
SECTION_NUMBER_RE = re.compile(r"^\d+\.\s+")
STEP_HEADING_RE = re.compile(r"^step \d+\b")


# The population is skill prose only; code and config are out
# of scope. The walk is not filtered to tracked files: the
# gate judges a skill before its first commit, not after.
def population(root: Path) -> list[Path]:
    """Prose files under the skills tree, tracked or not."""
    base = root / SKILLS_DIR
    if not base.is_dir():
        return []
    return walk_files(base, (DOC_SUFFIX,))


def binding_population(root: Path) -> list[Path]:
    """Skills and docs prose, binding homes excluded by path."""
    files: list[Path] = []
    for dirname in (SKILLS_DIR, DOCS_DIR):
        base = root / dirname
        if not base.is_dir():
            continue
        for path in walk_files(base, (DOC_SUFFIX,)):
            if BINDING_HOME_PART in path.relative_to(root).parts:
                continue
            files.append(path)
    return files


def _find_span_close(line: str, start: int, run: int) -> int | None:
    """End index of the backtick run of exactly ``run`` closing a span."""
    index = start
    length = len(line)
    while index < length:
        if line[index] != "`":
            index += 1
            continue
        run_end = index
        while run_end < length and line[run_end] == "`":
            run_end += 1
        if run_end - index == run:
            return run_end
        index = run_end
    return None


def _mask_code_spans(line: str) -> str:
    """The line with inline code spans blanked to spaces."""
    chars = list(line)
    index = 0
    length = len(line)
    while index < length:
        if line[index] != "`":
            index += 1
            continue
        run_end = index
        while run_end < length and line[run_end] == "`":
            run_end += 1
        close = _find_span_close(line, run_end, run_end - index)
        if close is None:
            index = run_end
            continue
        for position in range(index, close):
            chars[position] = " "
        index = close
    return "".join(chars)


def _mask_doc_lines(text: str) -> list[str]:
    """Doc lines with fenced blocks and code spans blanked."""
    masked: list[str] = []
    fence_char = ""
    for line in text.splitlines():
        stripped = line.lstrip()
        if fence_char:
            masked.append("")
            if stripped.startswith(fence_char * 3):
                fence_char = ""
            continue
        if stripped.startswith("```") or stripped.startswith("~~~"):
            fence_char = stripped[0]
            masked.append("")
            continue
        masked.append(_mask_code_spans(line))
    return masked


def _scan_file(root: Path, path: Path, text: str) -> list[Finding]:
    relpath = rel(root, path)
    findings: list[Finding] = []
    for lineno, line in enumerate(_mask_doc_lines(text), start=1):
        for rule, pattern in DATE_RULES:
            if pattern.search(line):
                findings.append(
                    Finding(
                        scanner="skill_form",
                        rule=rule,
                        path=relpath,
                        line=lineno,
                        message="date in skill prose (content withheld)",
                    )
                )
        heading = HEADING_RE.match(line)
        if heading and CHANGELOG_HEADING_RE.search(heading.group(1)):
            findings.append(
                Finding(
                    scanner="skill_form",
                    rule="skill-form/changelog-heading",
                    path=relpath,
                    line=lineno,
                    message=(
                        "changelog or history heading in a skill (content withheld)"
                    ),
                )
            )
        for _phrase, pattern in SUPERSEDED_PHRASES:
            if pattern.search(line):
                findings.append(
                    Finding(
                        scanner="skill_form",
                        rule="skill-form/superseded-language",
                        path=relpath,
                        line=lineno,
                        message=(
                            "superseded-rule language in a skill (content withheld)"
                        ),
                    )
                )
                break
        if any(pattern.search(line) for pattern in PROVENANCE_TAG_RES):
            findings.append(
                Finding(
                    scanner="skill_form",
                    rule="skill-form/provenance-tag",
                    path=relpath,
                    line=lineno,
                    message="provenance tag in a skill (content withheld)",
                )
            )
    return findings


def _heading_name(heading: str) -> str:
    """A heading's normalized name, section number stripped."""
    return SECTION_NUMBER_RE.sub("", heading.strip().casefold())


def _component_of(heading: str) -> str | None:
    """The component a level-2 heading opens, or None."""
    name = _heading_name(heading)
    if name == "governing rules":
        return "rules"
    if name == "procedure" or STEP_HEADING_RE.match(name):
        return "procedure"
    return None


def _segments(masked: list[str]) -> list[list]:
    """Level-2 sections as [component, heading line, lines, name]."""
    segments: list[list] = []
    current: list | None = None
    for lineno, line in enumerate(masked, start=1):
        heading = HEADING_RE.match(line)
        level = len(line) - len(line.lstrip("#"))
        if heading and level <= 2:
            current = [
                _component_of(heading.group(1)),
                lineno,
                [],
                _heading_name(heading.group(1)),
            ]
            segments.append(current)
            continue
        if current is not None:
            current[2].append(line)
    return segments


def _scan_temporal(root: Path, path: Path, text: str) -> list[Finding]:
    """The temporal-contract leg over one SKILL.md file."""
    relpath = rel(root, path)
    segments = _segments(_mask_doc_lines(text))
    unresolved = Finding(
        scanner="skill_form",
        rule="skill-form/temporal-contract-unresolved",
        path=relpath,
        line=1,
        message="component structure the segmenter cannot map",
    )
    rules = [segment for segment in segments if segment[0] == "rules"]
    if not rules:
        return [unresolved]
    heading_line, lines = rules[0][1], rules[0][2]
    mode = None
    for line in lines:
        match = TEMPORAL_TOKEN_RE.search(line)
        if match:
            mode = match.group(1)
            break
    if mode is None:
        return [
            Finding(
                scanner="skill_form",
                rule="skill-form/temporal-contract",
                path=relpath,
                line=heading_line,
                message=(
                    "no temporal-contract declaration in the Governing rules component"
                ),
            )
        ]
    if mode == "once-and-done":
        return []
    procedure = [segment for segment in segments if segment[0] == "procedure"]
    if not procedure:
        return [unresolved]
    prose = [line for segment in procedure for line in segment[2]]
    first = procedure[0]
    if STEP_HEADING_RE.match(first[3]):
        # Stepped form: the segment at the head of the step
        # sequence, when it is not the rules component, carries
        # the sequence's declarations and reads as procedure.
        index = next(i for i, segment in enumerate(segments) if segment is first)
        if index > 0 and segments[index - 1] is not rules[0]:
            prose = segments[index - 1][2] + prose
    missing = [
        label
        for label, pattern in (("Rotation:", ROTATION_RE), ("Stopping:", STOPPING_RE))
        if not any(pattern.search(line) for line in prose)
    ]
    if not missing:
        return []
    return [
        Finding(
            scanner="skill_form",
            rule="skill-form/temporal-contract",
            path=relpath,
            line=procedure[0][1],
            message=(
                f"{mode} contract without a {' and '.join(missing)} "
                "declaration in the Procedure component"
            ),
        )
    ]


def _read_text(path: Path) -> str | None:
    try:
        return path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None


def binding_patterns(root: Path) -> list[re.Pattern[str]]:
    """The built-in shapes plus every token the harness bindings declare."""
    builtin = [pattern for _shape, pattern in BINDING_SHAPES]
    return builtin + token_patterns(load_bindings(root))


def _scan_binding_file(
    root: Path, path: Path, text: str, patterns: list[re.Pattern[str]]
) -> list[Finding]:
    relpath = rel(root, path)
    findings: list[Finding] = []
    for lineno, line in enumerate(text.splitlines(), start=1):
        if any(pattern.search(line) for pattern in patterns):
            findings.append(
                Finding(
                    scanner="skill_form",
                    rule="skill-form/environment-binding",
                    path=relpath,
                    line=lineno,
                    message=(
                        "environment-binding shape in a skill or doc (content withheld)"
                    ),
                )
            )
    return findings


def scan(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    for path in population(root):
        text = _read_text(path)
        if text is None:
            continue
        findings.extend(_scan_file(root, path, text))
        if path.name == SKILL_FILE:
            findings.extend(_scan_temporal(root, path, text))
    patterns = binding_patterns(root)
    for path in binding_population(root):
        text = _read_text(path)
        if text is None:
            continue
        findings.extend(_scan_binding_file(root, path, text, patterns))
    return findings


SCANNER = Scanner(
    name="skill_form",
    description=(
        "skill files state the present only: no dates, changelog "
        "headings, superseded-rule language, or provenance tags; "
        "skills and docs carry no environment-binding shapes; "
        "every SKILL.md declares its temporal contract"
    ),
    run=scan,
)
