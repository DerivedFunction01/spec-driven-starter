"""Harness-binding scanner: every binding validates and its docs render.

Each ``harness/<id>/binding.json`` passes the vocabulary validator, is
named by its directory, shares no flag token or prefix, and the rendered
harness docs carry no drift from the bindings.
"""

from __future__ import annotations

from pathlib import Path

from backend.foundation.harness_bindings import (
    HARNESS_DIR,
    BindingError,
    binding_paths,
    load_binding,
    load_vocabulary,
    validate_binding,
)
from backend.foundation.harness_render import rendered_documents
from backend.foundation.scanners.base import Finding, Scanner
from backend.foundation.scanners.files import rel

VOCABULARY_PATH = f"{HARNESS_DIR}/capabilities.json"


def _finding(rule: str, path: str, message: str) -> Finding:
    return Finding(
        scanner="harness_binding",
        rule=f"harness-binding/{rule}",
        path=path,
        line=None,
        message=message,
    )


def _token_owners(found: list[tuple[str, dict]]) -> list[Finding]:
    owners: dict[str, str] = {}
    findings: list[Finding] = []
    for relpath, binding in found:
        tokens = [*binding.get("flag_tokens", ()), *binding.get("tool_prefixes", ())]
        for token in tokens:
            if token in owners:
                message = f"token also declared by {owners[token]}"
                findings.append(_finding("duplicate-token", relpath, message))
            else:
                owners[token] = relpath
    return findings


def _drift(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    for relpath, current, rendered in rendered_documents(root):
        if rendered is None:
            message = "rendered document lacks its harness-render markers"
            findings.append(_finding("missing-markers", relpath, message))
        elif rendered != current:
            message = "out of date; run tools/render_harness.py --apply"
            findings.append(_finding("render-drift", relpath, message))
    return findings


def scan(root: Path) -> list[Finding]:
    if not (root / HARNESS_DIR).is_dir():
        return []
    try:
        vocabulary = load_vocabulary(root)
    except BindingError as exc:
        return [_finding("vocabulary", VOCABULARY_PATH, str(exc))]
    paths = binding_paths(root)
    if not paths:
        message = "no harness/<id>/binding.json"
        return [_finding("no-binding", HARNESS_DIR, message)]
    findings: list[Finding] = []
    found: list[tuple[str, dict]] = []
    for path in paths:
        relpath = rel(root, path)
        try:
            binding = load_binding(path)
        except BindingError as exc:
            findings.append(_finding("unreadable", relpath, str(exc)))
            continue
        for problem in validate_binding(binding, vocabulary):
            findings.append(_finding("invalid", relpath, problem))
        if binding.get("id") != path.parent.name:
            message = "id must equal its directory name"
            findings.append(_finding("id-mismatch", relpath, message))
        found.append((relpath, binding))
    findings.extend(_token_owners(found))
    if not findings:
        findings.extend(_drift(root))
    return findings


SCANNER = Scanner(
    name="harness_binding",
    description=(
        "every harness binding validates against the capability "
        "vocabulary, is named by its directory, shares no token, and "
        "the rendered harness docs match the bindings"
    ),
    run=scan,
)
