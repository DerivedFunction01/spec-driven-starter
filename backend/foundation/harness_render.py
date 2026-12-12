"""Harness rendering: the generated blocks of the harness docs.

Pure text functions over loaded bindings; the CLI that writes them is
``tools/render_harness.py``, and the gate compares them for drift.
"""

from __future__ import annotations

from pathlib import Path

from backend.foundation.harness_bindings import (
    HARNESS_DIR,
    binding_paths,
    load_binding,
    load_vocabulary,
)

MARKER_OPEN = "<!-- harness-render:{name} -->"
MARKER_CLOSE = "<!-- /harness-render:{name} -->"


def _cell(entry: dict) -> str:
    form = entry.get("form")
    if form == "tool":
        text = f"`{entry.get('name', '')}`"
    elif form == "none":
        text = "none"
    else:
        text = entry.get("text", "")
    fallback = entry.get("fallback")
    return f"{text} (fallback: {fallback})" if fallback else text


def render_binding_section(binding: dict, vocabulary: dict) -> str:
    """One binding's capability table, in vocabulary order."""
    display = binding["display"]
    entries = binding["capabilities"]
    lines = [
        f"## The {display} binding",
        "",
        f"Where a generic file names a capability, a {display} agent uses:",
        "",
        f"| Generic capability | {display} tool |",
        "| --- | --- |",
    ]
    for cap_id, spec in vocabulary["capabilities"].items():
        if cap_id in entries:
            lines.append(f"| {spec['label']} | {_cell(entries[cap_id])} |")
    return "\n".join(lines) + "\n"


def render_connectors_section(binding: dict) -> str:
    """One binding's connector bullets; empty when it declares none."""
    bullets = binding.get("connectors") or []
    if not bullets:
        return ""
    lines = [f"## {binding['display']}", ""]
    lines.extend(f"- {bullet}" for bullet in bullets)
    return "\n".join(lines) + "\n"


def render_bindings_block(bindings: list[dict], vocabulary: dict) -> str:
    sections = [render_binding_section(b, vocabulary) for b in bindings]
    return "\n".join(sections)


def render_connectors_block(bindings: list[dict]) -> str:
    sections = [render_connectors_section(b) for b in bindings]
    return "\n".join(section for section in sections if section)


def replace_block(text: str, name: str, body: str) -> str | None:
    """The text with the named block's body replaced; None when unmarked."""
    opener = MARKER_OPEN.format(name=name)
    closer = MARKER_CLOSE.format(name=name)
    start = text.find(opener)
    end = text.find(closer)
    if start < 0 or end < start:
        return None
    head = text[: start + len(opener)]
    return f"{head}\n{body}{text[end:]}"


def rendered_documents(root: Path) -> list[tuple[str, str, str | None]]:
    """(path, current text, rendered text or None) per rendered document."""
    vocabulary = load_vocabulary(root)
    bindings = [load_binding(path) for path in binding_paths(root)]
    targets = (
        ("README.md", "bindings", render_bindings_block(bindings, vocabulary)),
        ("connectors.md", "connectors", render_connectors_block(bindings)),
    )
    documents: list[tuple[str, str, str | None]] = []
    for filename, name, body in targets:
        path = root / HARNESS_DIR / filename
        current = path.read_text(encoding="utf-8") if path.is_file() else ""
        relpath = f"{HARNESS_DIR}/{filename}"
        documents.append((relpath, current, replace_block(current, name, body)))
    return documents
