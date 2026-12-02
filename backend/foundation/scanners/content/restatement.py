"""Restatement scanner: one home per rule, deltas elsewhere.

A sentence of ``MIN_WORDS`` or more in two tracked documents is a finding;
fenced blocks are not read. Deliberate duplication is named with its reason
in ``EXCEPTIONS`` or the carrier-local ``restatement_exceptions.json``.
"""

from __future__ import annotations

import json
import re
from pathlib import Path

from backend.foundation.scanners.base import Finding, Scanner
from backend.foundation.scanners.files import rel, walk_tracked

MIN_WORDS = 10
EXCLUDED_TREES = ("flavors",)

_RESEARCH_SPINE = (
    "the shared spine of the research skills: deep_research states the "
    "spine once for both its poles, and scoped_open_research carries the "
    "same sentences because it is usable standalone"
)

EXCEPTIONS = {
    "a behavior change amends the spec in the same change that implements it": (
        "the constitution states the rule; the method derives it"
    ),
    "if nothing here fits look on the web for a maintained api or mcp server "
    "and set it up with the harnesss customconnector setup skill or build a "
    "custom connector": "shared routing preamble of the coding skills",
    "use museconnectorsearch to find other connectors and museskillsearch "
    "to find related skills": "shared routing preamble of the coding skills",
    "external services external services such as github are reached "
    "through your harnesss connectors and integrations in whatever form "
    "that harness exposes them": ("shared external-services tail of the coding skills"),
    "allow deeper branching only with a named justification sent to the "
    "commissioning coordinator and record the decision in the deliverable": (
        _RESEARCH_SPINE
    ),
    "carry the scope depth budget and stop condition into the deliverable "
    "unchanged so the reader can judge what the pass never looked at": (
        _RESEARCH_SPINE
    ),
    "report a hypothesis that prices at zero in its own buckets as a "
    "finding not as a near miss and keep it in the register with its "
    "zero price": _RESEARCH_SPINE,
    "run computebound census or clustering work under the callers stated "
    "venue discipline and author and grade locally where the venue adds "
    "nothing": _RESEARCH_SPINE,
    "set a budget before starting covering specimen or population caps "
    "the venue and the time the pass may spend and name which cap ends "
    "the pass first": _RESEARCH_SPINE,
    "split a cluster only when its specimens differ on a feature the "
    "material itself carries and merge clusters whose specimens share "
    "every feature the census measured": _RESEARCH_SPINE,
    "stop the whole pass when the stop condition is met or any budget "
    "cap is hit and deliver the register in whatever state it stands "
    "with the unexamined remainder named as residual": _RESEARCH_SPINE,
}

LOCAL_EXCEPTIONS = Path(
    "backend/foundation/scanners/content/restatement_exceptions.json"
)


def _exceptions(root: Path) -> dict[str, str]:
    """Canonical exceptions merged with the carrier's companion;
    a malformed companion fails loudly rather than hiding
    the carrier's dispositions."""
    merged = dict(EXCEPTIONS)
    companion = root / LOCAL_EXCEPTIONS
    if companion.is_file():
        data = json.loads(companion.read_text(encoding="utf-8"))
        if not isinstance(data, dict) or not all(
            isinstance(k, str) and isinstance(v, str) for k, v in data.items()
        ):
            raise ValueError(
                f"{LOCAL_EXCEPTIONS}: expected a JSON object of sentence to reason"
            )
        merged.update(data)
    return merged


_FENCE_RE = re.compile(r"^```", re.MULTILINE)
_SENTENCE_RE = re.compile(r"(?<=[.!?])\s+")
_WORD_RE = re.compile(r"[^a-z0-9 ]")


def _markdown_files(root: Path) -> list[Path]:
    found: list[Path] = []
    for path in walk_tracked(root, (".md",)):
        parts = path.relative_to(root).parts
        if parts and parts[0] in EXCLUDED_TREES and "files" in parts:
            continue
        found.append(path)
    return found


def _sentences(text: str) -> list[str]:
    """Normalized sentences of a document, fenced blocks removed."""
    kept: list[str] = []
    fenced = False
    for line in text.splitlines():
        if _FENCE_RE.match(line):
            fenced = not fenced
            continue
        if not fenced:
            kept.append(line)
    flat = " ".join(kept)
    sentences: list[str] = []
    for raw in _SENTENCE_RE.split(flat):
        norm = _WORD_RE.sub("", raw.lower())
        norm = re.sub(r"\s+", " ", norm).strip()
        if len(norm.split()) >= MIN_WORDS:
            sentences.append(norm)
    return sentences


def scan(root: Path) -> list[Finding]:
    exceptions = _exceptions(root)
    homes: dict[str, list[str]] = {}
    for path in _markdown_files(root):
        try:
            text = path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError):
            continue
        for sentence in set(_sentences(text)):
            homes.setdefault(sentence, []).append(rel(root, path))
    findings: list[Finding] = []
    for sentence, files in sorted(homes.items()):
        if len(files) < 2 or sentence in exceptions:
            continue
        files.sort()
        for extra in files[1:]:
            findings.append(
                Finding(
                    scanner="restatement",
                    rule="restatement/duplicate-sentence",
                    path=extra,
                    line=None,
                    message=(
                        f"a {len(sentence.split())}-word sentence is restated "
                        f"from {files[0]}; trim to its delta or a pointer"
                    ),
                )
            )
    return findings


SCANNER = Scanner(
    name="restatement",
    description="no rule sentence restated across tracked documents",
    run=scan,
)
