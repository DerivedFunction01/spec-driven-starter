"""Programme-token scanner: contract tokens from a file.

``STARTER_PROGRAMME_TOKENS_FILE`` wins, never falling
back; else the default under ``var/config/`` applies.
No inventory, no findings; tokens match exactly.
"""

from __future__ import annotations

import os
from pathlib import Path

from backend.foundation.scanners.base import Finding, Scanner
from backend.foundation.scanners.content.denylist_match import (
    parse_literals,
)
from backend.foundation.scanners.content.portability import scanned_files
from backend.foundation.scanners.files import rel

TOKENS_ENV_VAR = "STARTER_PROGRAMME_TOKENS_FILE"
DEFAULT_TOKENS_PATH = Path("var/config/programme-tokens.txt")


def token_matches(line: str, tokens: list[str]) -> bool:
    """True when the line contains any token, exactly."""
    return any(token in line for token in tokens)


def _resolve_tokens(root: Path) -> Path | None:
    raw = os.environ.get(TOKENS_ENV_VAR)
    if raw:
        return Path(raw)
    default = root / DEFAULT_TOKENS_PATH
    if default.is_file():
        return default
    return None


def _load_tokens(root: Path) -> list[str]:
    """The provisioned tokens; empty when none resolve."""
    tokens_path = _resolve_tokens(root)
    if tokens_path is None:
        return []
    try:
        lines = tokens_path.read_text(encoding="utf-8").splitlines()
    except OSError:
        return []
    return parse_literals(lines)


def _read_lines(path: Path) -> list[str] | None:
    try:
        return path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeDecodeError):
        return None


def scan(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    tokens = _load_tokens(root)
    if not tokens:
        return findings
    tokens_path = _resolve_tokens(root)
    tokens_real = None
    if tokens_path is not None:
        try:
            tokens_real = tokens_path.resolve()
        except OSError:
            tokens_real = None
    for path in scanned_files(root):
        if tokens_real is not None:
            try:
                if path.resolve() == tokens_real:
                    continue  # never scan the inventory itself
            except OSError:
                pass
        lines = _read_lines(path)
        if lines is None:
            continue
        for lineno, line in enumerate(lines, start=1):
            if token_matches(line, tokens):
                # NEVER include the token or the line content here.
                findings.append(
                    Finding(
                        scanner="programme_tokens",
                        rule="programme_tokens/contract",
                        path=rel(root, path),
                        line=lineno,
                        message=("programme contract token present (content withheld)"),
                    )
                )
    return findings


SCANNER = Scanner(
    name="programme_tokens",
    description="no provisioned programme contract tokens in tracked content",
    run=scan,
)
