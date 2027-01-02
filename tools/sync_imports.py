#!/usr/bin/env python3
"""Import extraction for the sync checker: the Python modules a
source imports (by AST) and an .mjs source's relative imports and
exports, read outside string, template, regex, and comment text.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path


def imported_modules(source: Path, package: str) -> set[str]:
    try:
        tree = ast.parse(source.read_text(encoding="utf-8"))
    except (OSError, SyntaxError):
        return set()
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            found.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            if node.level:
                parts = package.split(".") if package else []
                keep = len(parts) - (node.level - 1)
                base = parts[:keep] if keep > 0 else []
                if node.module:
                    base += node.module.split(".")
            elif node.module:
                base = node.module.split(".")
            else:
                continue
            if base:
                found.add(".".join(base))
                found.update(
                    ".".join(base + [alias.name])
                    for alias in node.names)
    return found


MJS_IMPORT_RE = re.compile(
    r"import\s+(?:(?P<names>\{[^}]*\})[^\"']*?)?from\s*"
    r"[\"'](?P<spec>\.[^\"']+)[\"']"
    r"|import\s*[\"'](?P<side>\.[^\"']+)[\"']"
    r"|export\s+(?:\{[^}]*\}|\*)\s+from\s*"
    r"[\"'](?P<reexport>\.[^\"']+)[\"']")
MJS_EXPORT_RE = re.compile(
    r"export\s+(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)"
    r"|export\s*\{([^}]*)\}")


_REGEX_PREV_CHARS = set("(,=:[!&|?{};+-*%<>^~")
_REGEX_PREV_WORDS = {
    "return", "typeof", "instanceof", "in", "of", "new", "delete",
    "void", "case", "do", "else", "yield", "await",
}


def _literal_spans(text: str) -> list[tuple[int, int]]:
    """Spans of literals (string, template, regex) and comments.

    Matches starting inside a span are text, not code; a slash
    opens a regex only where no operand can precede it.
    """
    spans: list[tuple[int, int]] = []
    i, n = 0, len(text)
    prev = ""
    word = ""
    while i < n:
        ch = text[i]
        if ch in "'\"`":
            start, quote = i, ch
            i += 1
            depth: list[int] = []
            while i < n:
                c = text[i]
                if c == "\\":
                    i += 2
                    continue
                if quote == "`" and c == "$" and text[i + 1 : i + 2] == "{":
                    depth.append(1)
                    i += 2
                    continue
                if depth and c == "{":
                    depth[-1] += 1
                elif depth and c == "}":
                    depth[-1] -= 1
                    if depth[-1] == 0:
                        depth.pop()
                elif not depth and c == quote:
                    i += 1
                    break
                i += 1
            spans.append((start, i))
            prev, word = quote, ""
        elif ch == "/" and text[i + 1 : i + 2] == "/":
            end = text.find("\n", i)
            end = n if end == -1 else end
            spans.append((i, end))
            i = end
        elif ch == "/" and text[i + 1 : i + 2] == "*":
            end = text.find("*/", i + 2)
            end = n if end == -1 else end + 2
            spans.append((i, end))
            i = end
        elif ch == "/" and (not prev or prev in _REGEX_PREV_CHARS
                            or word in _REGEX_PREV_WORDS):
            start = i
            i += 1
            in_class = False
            while i < n:
                c = text[i]
                if c == "\\":
                    i += 2
                    continue
                if c == "[":
                    in_class = True
                elif c == "]":
                    in_class = False
                elif c == "/" and not in_class:
                    i += 1
                    break
                elif c == "\n":
                    break
                i += 1
            while i < n and (text[i].isalpha()):
                i += 1
            spans.append((start, i))
            prev, word = "/", ""
        else:
            if ch.isalnum() or ch in "_$":
                word = (word + ch) if prev and (
                    prev.isalnum() or prev in "_$") else ch
            elif not ch.isspace():
                prev, word = ch, ""
                i += 1
                continue
            else:
                i += 1
                continue
            prev = ch
            i += 1
    return spans


def mjs_imports(source: Path) -> list[tuple[str, list[str]]]:
    """Relative imports of an .mjs source: (specifier, names)."""
    try:
        text = source.read_text(encoding="utf-8")
    except OSError:
        return []
    spans = _literal_spans(text)

    def in_literal(pos: int) -> bool:
        return any(start <= pos < end for start, end in spans)

    found = []
    for match in MJS_IMPORT_RE.finditer(text):
        if in_literal(match.start()):
            continue
        spec = (match.group("spec") or match.group("side")
                or match.group("reexport"))
        names = []
        if match.group("names"):
            for part in match.group("names").strip("{}").split(","):
                part = part.strip()
                if part:
                    names.append(part.split(" as ")[0].strip())
        found.append((spec, names))
    return found


def mjs_exports(source: Path) -> set[str] | None:
    """Exported names of an .mjs source, or None when the source
    declares no exports the check can read."""
    try:
        text = source.read_text(encoding="utf-8")
    except OSError:
        return None
    found = set()
    for match in MJS_EXPORT_RE.finditer(text):
        if match.group(1):
            found.add(match.group(1))
        elif match.group(2):
            for part in match.group(2).split(","):
                part = part.strip()
                if part:
                    found.add(part.split(" as ")[-1].strip())
    return found or None
