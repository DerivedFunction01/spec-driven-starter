"""Equivalence scanner: twin Node/Python forms agree.

Runs every declared twin pair over the shared fixture corpus
and fails on verdict disagreement; a recorded override in
tools/gate/equivalence-overrides.json is the only release.
"""

from __future__ import annotations

import contextlib
import json
import os
import shutil
import subprocess
import tempfile
from collections.abc import Iterator
from datetime import date
from pathlib import Path

from backend.foundation.scanners.base import (
    SEVERITY_ERROR,
    SEVERITY_NOTICE,
    Finding,
    Scanner,
)
from backend.foundation.scanners.content.denylist import (
    SCANNER as DENYLIST_SCANNER,
)
from backend.foundation.scanners.content.living_dates import (
    SCANNER as LIVING_DATES_SCANNER,
)
from backend.foundation.scanners.content.portability import (
    SCANNER as PORTABILITY_SCANNER,
)
from backend.foundation.scanners.runtime.time_ownership import (
    SCANNER as TIME_OWNERSHIP_SCANNER,
)
from backend.foundation.scanners.runtime.writer_uniqueness import (
    SCANNER as WRITER_UNIQUENESS_SCANNER,
)
from backend.foundation.scanners.structure.length import SCANNER as LENGTH_SCANNER
from backend.foundation.scanners.structure.path_discipline import (
    SCANNER as PATH_DISCIPLINE_SCANNER,
)

CORPUS_REL = Path("tools/gate/fixtures")
NODE_TWIN_REL = Path("tools/gate/scanners")
REGISTER_REL = Path("tools/gate/equivalence-overrides.json")
DENYLIST_ENV_VAR = "STARTER_DENYLIST_FILE"
NODE_TIMEOUT = 180

# The declared twin pairs and each corpus tree's staging
# discipline, as the corpus README states it: strip one
# stored .txt suffix, stage a git index, or both.
TWINS: dict[str, tuple[Scanner, dict]] = {
    "denylist": (DENYLIST_SCANNER, {"git": True, "denylist_env": True}),
    "length": (LENGTH_SCANNER, {"git": True, "band_commit_lines": 600}),
    "living_dates": (LIVING_DATES_SCANNER, {"git": True}),
    "path_discipline": (
        PATH_DISCIPLINE_SCANNER,
        {"git": True, "strip_txt": True},
    ),
    "portability": (PORTABILITY_SCANNER, {"git": True}),
    "time_ownership": (TIME_OWNERSHIP_SCANNER, {"strip_txt": True}),
    "writer_uniqueness": (WRITER_UNIQUENESS_SCANNER, {"strip_txt": True}),
}

OVERRIDE_FIELDS = ("rule", "scope", "changer", "approver", "reason", "expires")

Verdict = set[tuple[str, str, int | None, str]]


def _finding(
    rule: str, path: str, message: str, severity: str = SEVERITY_ERROR
) -> Finding:
    """One equivalence finding at a corpus or register path."""
    return Finding(
        scanner="equivalence",
        rule=rule,
        path=path,
        line=None,
        message=message,
        severity=severity,
    )


def _git(root: Path, *args: str) -> bool:
    """Run git at root; True when it exits successfully."""
    git = shutil.which("git")
    if git is None:
        return False
    try:
        result = subprocess.run(
            [git, "-C", str(root), *args],
            capture_output=True,
            text=True,
            timeout=30,
            check=False,
        )
    except (OSError, subprocess.SubprocessError):
        return False
    return result.returncode == 0


def _strip_suffixes(dest: Path) -> None:
    """Drop one stored .txt suffix from every staged file name."""
    for path in sorted(dest.rglob("*.txt")):
        path.rename(path.with_suffix(""))


def _band_trim(dest: Path, band_lines: int) -> dict[Path, bytes]:
    """Trim staged files to the band base; return their originals."""
    originals: dict[Path, bytes] = {}
    for path in sorted(dest.rglob("*")):
        if not path.is_file():
            continue
        lines = path.read_text(encoding="utf-8").splitlines()
        if len(lines) > band_lines:
            originals[path] = path.read_bytes()
            trimmed = "\n".join(lines[:band_lines]) + "\n"
            path.write_text(trimmed, encoding="utf-8")
    return originals


def _restore(originals: dict[Path, bytes]) -> None:
    """Put back the file contents a band trim set aside."""
    for path, content in originals.items():
        path.write_bytes(content)


def _stage(tree: Path, dest: Path, spec: dict, variant: str) -> bool:
    """Copy a corpus tree to dest under its staging discipline."""
    shutil.copytree(tree, dest)
    if spec.get("strip_txt"):
        _strip_suffixes(dest)
    originals: dict[Path, bytes] = {}
    band_lines = spec.get("band_commit_lines")
    if variant == "band" and band_lines:
        originals = _band_trim(dest, band_lines)
    if spec.get("git"):
        if not _git(dest, "init", "-q") or not _git(dest, "add", "-A"):
            return False
        if originals and not _git(
            dest,
            "-c",
            "user.name=equivalence",
            "-c",
            "user.email=equivalence@localhost",
            "commit",
            "-q",
            "-m",
            "band base",
        ):
            return False
    _restore(originals)
    return True


@contextlib.contextmanager
def _denylist_env(list_path: Path) -> Iterator[None]:
    """Point the denylist env var at a staged list, then restore."""
    old = os.environ.get(DENYLIST_ENV_VAR)
    os.environ[DENYLIST_ENV_VAR] = str(list_path)
    try:
        yield
    finally:
        if old is None:
            os.environ.pop(DENYLIST_ENV_VAR, None)
        else:
            os.environ[DENYLIST_ENV_VAR] = old


def _python_verdict(scanner: Scanner, staged: Path, spec: dict) -> Verdict:
    """The Python twin's verdict set over a staged tree."""
    if spec.get("denylist_env"):
        with _denylist_env(staged / "list.txt"):
            findings = scanner.run(staged)
    else:
        findings = scanner.run(staged)
    return {(f.rule, f.path, f.line, f.severity) for f in findings}


def _node_verdict(
    node: str, twin_path: Path, staged: Path, spec: dict
) -> Verdict | None:
    """The Node twin's verdict set, or None when the run fails."""
    env = {k: v for k, v in os.environ.items() if k != DENYLIST_ENV_VAR}
    if spec.get("denylist_env"):
        env[DENYLIST_ENV_VAR] = str(staged / "list.txt")
    try:
        result = subprocess.run(
            [node, str(twin_path), "--target", str(staged), "--json"],
            capture_output=True,
            text=True,
            timeout=NODE_TIMEOUT,
            env=env,
            cwd=staged,
            check=False,
        )
        payload = json.loads(result.stdout)
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError):
        return None
    findings = payload.get("findings") if isinstance(payload, dict) else None
    if not isinstance(findings, list):
        return None
    verdict: Verdict = set()
    for item in findings:
        if isinstance(item, dict):
            verdict.add(
                (
                    item.get("rule"),
                    item.get("path"),
                    item.get("line"),
                    item.get("severity"),
                )
            )
    return verdict


def _describe(items: Verdict) -> str:
    """Render verdict tuples compactly for a finding message."""
    parts = []
    for rule, path, line, severity in sorted(items, key=str):
        where = f"{path}:{line}" if line is not None else f"{path}"
        parts.append(f"{rule} at {where} ({severity})")
    shown = "; ".join(parts[:8])
    if len(parts) > 8:
        shown += f"; and {len(parts) - 8} more"
    return shown


def _override_status(entry: object, today: date) -> tuple[str, str]:
    """(status, detail): ok, expired, or invalid with its reason."""
    if not isinstance(entry, dict):
        return "invalid", "entry is not an object"
    for field in OVERRIDE_FIELDS:
        value = entry.get(field)
        if not isinstance(value, str) or not value.strip():
            return "invalid", f"field {field} is missing or empty"
    if entry["approver"].strip() == entry["changer"].strip():
        return "invalid", "approver is the changer"
    try:
        expires = date.fromisoformat(entry["expires"].strip())
    except ValueError:
        return "invalid", "expires is not an ISO date"
    if expires < today:
        return "expired", f"expiry {expires.isoformat()} has passed"
    return "ok", ""


def _covers(entry: dict, rule: str, fixture_id: str) -> bool:
    """Whether a valid override names this divergence."""
    return entry["rule"] == rule and entry["scope"] in (fixture_id, rule, "*")


def _load_register(root: Path) -> tuple[list, list[Finding]]:
    """(entries, findings): the override register's raw entries."""
    path = root / REGISTER_REL
    if not path.is_file():
        return [], []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError):
        data = None
    entries = data.get("overrides") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        return [], [
            _finding(
                "equivalence/register-unreadable",
                REGISTER_REL.as_posix(),
                "the override register does not parse as an overrides list",
            )
        ]
    return entries, []


def _check_fixture(
    node: str,
    twin_path: Path,
    rule: str,
    scanner: Scanner,
    spec: dict,
    variant_dir: Path,
    valid: list[dict],
) -> list[Finding]:
    """Compare both twins over one staged fixture tree."""
    fixture_id = f"{rule}/{variant_dir.name}"
    corpus_path = f"{CORPUS_REL.as_posix()}/{fixture_id}"
    with tempfile.TemporaryDirectory() as tmp:
        staged = Path(tmp) / "tree"
        if not _stage(variant_dir / "tree", staged, spec, variant_dir.name):
            return [
                _finding(
                    "equivalence/staging-failed",
                    corpus_path,
                    f"could not stage fixture {fixture_id}",
                )
            ]
        python_verdict = _python_verdict(scanner, staged, spec)
        node_verdict = _node_verdict(node, twin_path, staged, spec)
    if node_verdict is None:
        return [
            _finding(
                "equivalence/twin-run-failed",
                corpus_path,
                f"the Node twin for {rule} returned no verdict on {fixture_id}",
            )
        ]
    if python_verdict == node_verdict:
        return []
    message = (
        f"twin verdicts disagree on {fixture_id}: "
        f"python-only [{_describe(python_verdict - node_verdict)}]; "
        f"node-only [{_describe(node_verdict - python_verdict)}]"
    )
    for entry in valid:
        if _covers(entry, rule, fixture_id):
            return [
                _finding(
                    "equivalence/override-applied",
                    corpus_path,
                    f"divergence on {fixture_id} released by recorded "
                    f"override (approver {entry['approver']}, "
                    f"expires {entry['expires']})",
                    SEVERITY_NOTICE,
                )
            ]
    return [_finding("equivalence/divergence", corpus_path, message)]


def scan(root: Path) -> list[Finding]:
    corpus = root / CORPUS_REL
    armed = corpus.is_dir() and any((corpus / rule).is_dir() for rule in TWINS)
    if not armed:
        return []
    findings: list[Finding] = []
    entries, register_findings = _load_register(root)
    findings.extend(register_findings)
    valid: list[dict] = []
    for index, entry in enumerate(entries):
        status, detail = _override_status(entry, date.today())
        if status == "ok":
            valid.append(entry)
        elif status == "expired":
            findings.append(
                _finding(
                    "equivalence/override-expired",
                    REGISTER_REL.as_posix(),
                    f"override {index} releases nothing: {detail}",
                    SEVERITY_NOTICE,
                )
            )
        else:
            findings.append(
                _finding(
                    "equivalence/override-invalid",
                    REGISTER_REL.as_posix(),
                    f"override {index} is void: {detail}",
                    SEVERITY_NOTICE,
                )
            )
    node = shutil.which("node")
    if node is None:
        findings.append(
            _finding(
                "equivalence/node-unavailable",
                CORPUS_REL.as_posix(),
                "node is not on PATH; twin verdicts cannot be compared",
            )
        )
        return findings
    for rule in sorted(TWINS):
        scanner, spec = TWINS[rule]
        rule_dir = corpus / rule
        if not rule_dir.is_dir():
            continue
        twin_path = root / NODE_TWIN_REL / f"{rule}.mjs"
        if not twin_path.is_file():
            findings.append(
                _finding(
                    "equivalence/twin-missing",
                    f"{CORPUS_REL.as_posix()}/{rule}",
                    f"declared twin {rule} has no Node form at "
                    f"{NODE_TWIN_REL.as_posix()}/{rule}.mjs",
                )
            )
            continue
        variants = sorted(p for p in rule_dir.iterdir() if (p / "tree").is_dir())
        for variant_dir in variants:
            findings.extend(
                _check_fixture(node, twin_path, rule, scanner, spec, variant_dir, valid)
            )
    return findings


SCANNER = Scanner(
    name="equivalence",
    description="twin Node/Python forms agree over the shared fixture corpus",
    run=scan,
)
