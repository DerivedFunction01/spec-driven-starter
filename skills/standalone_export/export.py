#!/usr/bin/env python3
"""Assemble one self-contained HTML artifact from a repo's page or
component sources, its kit styling inlined, with the declared
options as study-form toggles. Standard library only."""

import argparse
import html
import json
import re
import sys
from pathlib import Path

INCLUDE_RE = re.compile(r"^\s*<!--\s*@component\s+([A-Za-z0-9_-]+)\s*-->\s*$")
NAME_RE = re.compile(r"^[A-Za-z0-9_-]+$")

EXTERNAL_PATTERNS = [
    (re.compile(r"<link\b[^>]*", re.IGNORECASE), "link element"),
    (re.compile(r"<script\b[^>]*\bsrc\s*=", re.IGNORECASE),
     "external script"),
    (re.compile(r"""\b(?:src|href)\s*=\s*"(?:https?:)?//[^"]*""",
                re.IGNORECASE), "absolute URL"),
    (re.compile(r"""\b(?:src|href)\s*=\s*'(?:https?:)?//[^']*""",
                re.IGNORECASE), "absolute URL"),
    (re.compile(r"@import\b[^;]*", re.IGNORECASE), "CSS import"),
    (re.compile(r"url\(\s*['\"]?https?:[^)]*", re.IGNORECASE),
     "absolute URL in CSS"),
]

CHROME_CSS = """\
/* Study chrome (not the site's): the toggle bar. */
.study-bar { position: sticky; top: 0; z-index: 60; background: #f4f4f2; color: #1c2733;
  font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  border-bottom: 2px solid #1c2733; padding: 12px 16px 10px; }
.study-bar-in { max-width: 1280px; margin: 0 auto; }
.study-readout { font-size: 14px; margin: 0 0 10px; }
.study-readout strong { font-weight: 700; }
.study-readout[hidden] { display: none; }
.study-bar-actions { display: flex; justify-content: flex-end; margin: 0 0 10px; }
.study-bar--collapsed .study-bar-head { display: flex; align-items: center; gap: 12px; }
.study-bar--collapsed .study-readout { flex: 1 1 auto; min-width: 0; }
.study-bar--collapsed .study-bar-actions { margin: 0; }
.study-collapse { flex: 0 0 auto; font: inherit; font-size: 13.5px; font-weight: 600;
  background: #fff; color: #1c2733; border: 1px solid #1c2733; border-radius: 8px;
  padding: 6px 12px; cursor: pointer; }
.study-collapse:focus-visible { outline: 2px solid #0a6ebd; outline-offset: 2px; }
.study-bar--collapsed { padding-top: 8px; padding-bottom: 8px; }
.study-bar--collapsed .study-readout { margin: 0; }
.study-bar--collapsed .study-toggles { display: none; }
.study-toggles { display: grid; gap: 10px; }
@media (min-width: 900px) { .study-toggles { grid-template-columns: repeat(3, 1fr); } }
.study-toggle { background: #fff; border: 1px solid #c9ced4; border-radius: 8px; padding: 9px 11px; }
.study-switch { display: flex; align-items: center; gap: 8px; font-size: 15px; font-weight: 600;
  cursor: pointer; }
.study-switch input { width: 19px; height: 19px; accent-color: #0a6ebd; cursor: pointer; }
.study-toggle p { font-size: 12.5px; line-height: 1.45; color: #45525f; margin: 6px 0 0; }
.study-seg { display: flex; gap: 14px; flex-wrap: wrap; }
.study-seg label { display: flex; align-items: center; gap: 6px; font-size: 14.5px; font-weight: 600; cursor: pointer; }
.study-seg input { width: 17px; height: 17px; accent-color: #0a6ebd; cursor: pointer; }"""

SCRIPT_TEMPLATE = """\
"use strict";
const STUDY = /*__STUDY__*/;
function applyMap(m) {
  for (const id in m) {
    const el = document.getElementById(id);
    if (el) el.hidden = m[id];
  }
}
function render() {
  const on = [];
  const strip = [];
  for (const sw of STUDY.switches) {
    const input = document.querySelector('input[data-toggle="' + sw.name + '"]');
    const isOn = !!(input && input.checked);
    applyMap(isOn ? sw.on : sw.off);
    if (isOn) { on.push(sw.label); strip.push(sw.short); }
  }
  for (const ch of STUDY.choices) {
    const sel = document.querySelector('input[name="' + ch.name + '"]:checked');
    const v = sel ? sel.value : ch.default;
    applyMap(ch.states[v]);
    document.getElementById(ch.effectId).textContent = ch.effects[v];
    if (v !== ch.default) {
      on.push(ch.label + ": " + ch.labels[v]);
      strip.push(ch.shorts[v]);
    }
  }
  document.getElementById("readout").textContent =
    on.length ? on.join(" \\u00b7 ") : "nothing. The page exactly as it stands today";
  document.getElementById("readout-strip-text").textContent =
    strip.length ? strip.join(" \\u00b7 ") : "all off";
}
document.querySelectorAll("[data-toggle]").forEach((input) =>
  input.addEventListener("change", render));
document.querySelectorAll('input[type="radio"]').forEach((input) =>
  input.addEventListener("change", render));
const barEl = document.querySelector(".study-bar");
const collapseBtn = document.getElementById("study-collapse");
let barCollapsed = false;
function setBarCollapsed(c) {
  barCollapsed = c;
  barEl.classList.toggle("study-bar--collapsed", c);
  document.getElementById("readout-full").hidden = c;
  document.getElementById("readout-strip").hidden = !c;
  collapseBtn.textContent = c ? "Show options" : "Hide options";
  collapseBtn.setAttribute("aria-expanded", String(!c));
}
collapseBtn.addEventListener("click", () => setBarCollapsed(!barCollapsed));
render();
"""


class ExportError(Exception):
    """A named refusal: the export does not happen."""


def load_kit(kit_path):
    """Inline the kit CSS: a file as-is, or a directory's files in
    kit-order.txt order (sorted order when no order file stands)."""
    if kit_path.is_file():
        return "/* ==== kit %s ==== */\n%s" % (
            kit_path.name, kit_path.read_text(encoding="utf-8"))
    if not kit_path.is_dir():
        raise ExportError("kit not found: %s" % kit_path)
    found = {}
    for path in kit_path.rglob("*.css"):
        found[path.relative_to(kit_path).as_posix()] = path
    order_file = kit_path / "kit-order.txt"
    if order_file.is_file():
        order = [line.strip() for line in
                 order_file.read_text(encoding="utf-8").splitlines()
                 if line.strip() and not line.strip().startswith("#")]
        for rel in order:
            if rel not in found:
                raise ExportError(
                    "kit-order.txt names a missing file: %s" % rel)
        unlisted = sorted(set(found) - set(order))
        if unlisted:
            raise ExportError(
                "kit files missing from kit-order.txt: %s"
                % ", ".join(unlisted))
    else:
        order = sorted(found)
    parts = []
    for rel in order:
        parts.append("/* ==== kit %s ==== */\n%s" % (
            rel, found[rel].read_text(encoding="utf-8")))
    return "\n".join(parts)


class Assembler:
    """Expands @component includes over a repo's fragment files."""

    def __init__(self, repo, pages_dir, components_dir):
        self.pages_dir = repo / pages_dir
        self.components_dir = repo / components_dir
        self.used = []

    def component(self, name, stack):
        if not NAME_RE.match(name):
            raise ExportError("bad component name: %r" % name)
        if name in stack:
            raise ExportError("include cycle: %s"
                              % " -> ".join(stack + [name]))
        path = self.components_dir / (name + ".html")
        if not path.is_file():
            raise ExportError("component not found: %s (looked for %s)"
                              % (name, path))
        if name not in self.used:
            self.used.append(name)
        return self.expand(path.read_text(encoding="utf-8"),
                            stack + [name])

    def expand(self, text, stack):
        lines = []
        for line in text.splitlines():
            match = INCLUDE_RE.match(line)
            if match:
                lines.append(self.component(match.group(1), stack))
            else:
                lines.append(line)
        return "\n".join(lines)

    def page(self, route):
        rel = route.strip("/")
        path = self.pages_dir / ((rel + ".html") if rel else "index.html")
        if not path.is_file():
            raise ExportError("page not found: %s (looked for %s)"
                              % (route, path))
        return self.expand(path.read_text(encoding="utf-8"), [])

    def component_set(self, names):
        parts = []
        for name in names:
            parts.append("<!-- component: %s -->\n%s"
                         % (name, self.component(name, [])))
        return "\n".join(parts)


def load_options(path):
    """Read and validate the options file; returns option dicts."""
    if path is None:
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise ExportError("options file unreadable: %s (%s)" % (path, exc))
    options = data.get("options") if isinstance(data, dict) else data
    if not isinstance(options, list):
        raise ExportError("options file holds no option list: %s" % path)
    seen = set()
    for opt in options:
        name = opt.get("name", "")
        if not NAME_RE.match(name):
            raise ExportError("bad option name: %r" % name)
        if name in seen:
            raise ExportError("duplicate option name: %s" % name)
        seen.add(name)
        kind = opt.get("kind")
        if kind == "switch":
            if opt.get("mode") not in ("show", "hide"):
                raise ExportError(
                    "option %s: mode must be 'show' or 'hide'" % name)
            if not opt.get("targets"):
                raise ExportError("option %s: no targets declared" % name)
        elif kind == "choice":
            choices = opt.get("choices") or []
            if len(choices) < 2:
                raise ExportError(
                    "option %s: a choice needs at least two choices" % name)
            values = [c.get("value") for c in choices]
            if len(set(values)) != len(values):
                raise ExportError("option %s: duplicate choice value" % name)
            if sum(1 for c in choices if c.get("default")) > 1:
                raise ExportError(
                    "option %s: more than one default choice" % name)
            for choice in choices:
                clash = (set(choice.get("show") or [])
                         & set(choice.get("hide") or []))
                if clash:
                    raise ExportError(
                        "option %s choice %s: target in both show and "
                        "hide: %s" % (name, choice.get("value"),
                                      ", ".join(sorted(clash))))
        else:
            raise ExportError("option %s: unknown kind %r" % (name, kind))
    return options


def govern(options):
    """Compute each target's rest state and each option's state
    maps. A target governed twice is a named error."""
    owner = {}
    rest = {}
    study = {"switches": [], "choices": []}

    def claim(opt_name, target):
        if target in owner:
            raise ExportError(
                "target %s is governed by both %s and %s"
                % (target, owner[target], opt_name))
        owner[target] = opt_name

    for opt in options:
        name = opt["name"]
        if opt["kind"] == "switch":
            hidden_at_rest = opt["mode"] == "show"
            on, off = {}, {}
            for target in opt["targets"]:
                claim(name, target)
                rest[target] = hidden_at_rest
                off[target] = hidden_at_rest
                on[target] = not hidden_at_rest
            study["switches"].append({
                "name": name, "label": opt["label"],
                "short": opt.get("short", opt["label"]),
                "on": on, "off": off})
        else:
            choices = opt["choices"]
            default = next((c for c in choices if c.get("default")),
                           choices[0])
            targets = set()
            for choice in choices:
                targets |= set(choice.get("show") or [])
                targets |= set(choice.get("hide") or [])
            for target in sorted(targets):
                claim(name, target)
                if target in (default.get("show") or []):
                    rest[target] = False
                elif target in (default.get("hide") or []):
                    rest[target] = True
                elif any(target in (c.get("show") or []) for c in choices):
                    rest[target] = True
                else:
                    rest[target] = False
            states, effects, labels, shorts = {}, {}, {}, {}
            for choice in choices:
                state = {}
                for target in targets:
                    if target in (choice.get("show") or []):
                        state[target] = False
                    elif target in (choice.get("hide") or []):
                        state[target] = True
                    else:
                        state[target] = rest[target]
                states[choice["value"]] = state
                effects[choice["value"]] = choice["effect"]
                labels[choice["value"]] = choice["label"]
                shorts[choice["value"]] = choice.get(
                    "short", choice["label"])
            study["choices"].append({
                "name": name, "label": opt["label"],
                "default": default["value"],
                "effectId": name + "-effect", "states": states,
                "effects": effects, "labels": labels, "shorts": shorts})
    return study, rest


def set_hidden(text, target, hidden):
    """Set or clear the hidden attribute on the one element whose
    id is target; a missing or repeated id is a named error."""
    pattern = re.compile(r"""(?<![-\w])id\s*=\s*(["'])"""
                         + re.escape(target) + r"""\1""")
    matches = list(pattern.finditer(text))
    if not matches:
        raise ExportError("target id not found in the assembled "
                          "page: %s" % target)
    if len(matches) > 1:
        raise ExportError("target id appears %d times in the "
                          "assembled page: %s" % (len(matches), target))
    match = matches[0]
    start = text.rfind("<", 0, match.start())
    end = text.find(">", match.end())
    tag = text[start:end + 1]
    has = re.search(r"\bhidden\b", tag)
    if hidden and not has:
        if tag.endswith("/>"):
            tag = tag[:-2] + " hidden/>"
        else:
            tag = tag[:-1] + " hidden>"
    elif not hidden and has:
        tag = re.sub(r"\s+hidden(?:\s*=\s*(?:\"[^\"]*\"|'[^']*'))?",
                     "", tag, count=1)
    return text[:start] + tag + text[end + 1:]


def build_bar(options, study):
    """The study-form control bar for the declared options."""
    cards = []
    by_name = {opt["name"]: opt for opt in options}
    for entry in study["switches"]:
        opt = by_name[entry["name"]]
        cards.append(
            '<div class="study-toggle">\n'
            '<label class="study-switch">'
            '<input type="checkbox" data-toggle="%s"> '
            "<span>%s</span></label>\n"
            "<p>%s</p>\n</div>"
            % (entry["name"], html.escape(opt["label"]),
               html.escape(opt["effect"])))
    for entry in study["choices"]:
        opt = by_name[entry["name"]]
        radios = []
        for choice in opt["choices"]:
            checked = " checked" if choice["value"] == entry["default"] \
                else ""
            radios.append('<label><input type="radio" name="%s" '
                          'value="%s"%s> %s</label>'
                          % (entry["name"],
                             html.escape(choice["value"], quote=True),
                             checked, html.escape(choice["label"])))
        default_effect = entry["effects"][entry["default"]]
        cards.append(
            '<div class="study-toggle">\n'
            '<div class="study-seg" role="radiogroup" '
            'aria-label="%s">\n%s\n</div>\n'
            '<p id="%s">%s</p>\n</div>'
            % (html.escape(opt["label"], quote=True),
               "\n".join(radios), entry["effectId"],
               html.escape(default_effect)))
    return (
        '<div class="study-bar">\n<div class="study-bar-in">\n'
        '<div class="study-bar-head">\n'
        '<p class="study-readout" id="readout-full"><strong>On:</strong> '
        '<span id="readout">nothing. The page exactly as it stands '
        "today</span></p>\n"
        '<p class="study-readout" id="readout-strip" hidden>'
        "<strong>Study options</strong> &mdash; "
        '<span id="readout-strip-text">all off</span></p>\n'
        '<div class="study-bar-actions"><button type="button" '
        'class="study-collapse" id="study-collapse" '
        'aria-expanded="true" aria-controls="study-controls">'
        "Hide options</button></div>\n</div>\n"
        '<div class="study-toggles" id="study-controls">\n'
        + "\n".join(cards)
        + "\n</div>\n</div>\n</div>")


def external_references(document):
    """Every reference that would take the artifact off its own
    file: absolute URLs, external scripts, link elements, imports."""
    found = []
    for pattern, kind in EXTERNAL_PATTERNS:
        for match in pattern.finditer(document):
            text = match.group(0)
            if text not in found:
                found.append(text)
    return found


def main(argv=None):
    parser = argparse.ArgumentParser(
        description="Assemble a standalone study-form HTML artifact "
                    "from a repo's page or component sources.")
    parser.add_argument("--repo", required=True, type=Path)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--page", help="page route, e.g. / or /services/x")
    group.add_argument("--components",
                       help="comma-separated component names")
    parser.add_argument("--kit", required=True, type=Path,
                        help="kit CSS file, or directory of CSS files")
    parser.add_argument("-o", "--out", type=Path,
                        help="output file (default: <repo>/var/handover/)")
    parser.add_argument("--options", type=Path,
                        help="options JSON declaring the toggles")
    parser.add_argument("--title", help="artifact title")
    parser.add_argument("--pages-dir", default="pages")
    parser.add_argument("--components-dir", default="components")
    args = parser.parse_args(argv)

    try:
        if not args.repo.is_dir():
            raise ExportError("repo not found: %s" % args.repo)
        kit_css = load_kit(args.kit)
        assembler = Assembler(args.repo, args.pages_dir,
                              args.components_dir)
        if args.page is not None:
            body = assembler.page(args.page)
            slug = args.page.strip("/").replace("/", "-") or "index"
            segment = args.page.strip("/").split("/")[-1]
            title = args.title or (
                (segment.replace("-", " ").capitalize()
                 if segment else "Index")
                + " page: standalone export")
        else:
            names = [n.strip() for n in args.components.split(",")
                     if n.strip()]
            if not names:
                raise ExportError("no components named")
            body = assembler.component_set(names)
            slug = "components-" + "-".join(names)
            title = args.title or (
                "Components (%s): standalone export" % ", ".join(names))
        options = load_options(args.options)
        study, rest = govern(options)
        for target, hidden in rest.items():
            body = set_hidden(body, target, hidden)
        parts = ["<!DOCTYPE html>", '<html lang="en">', "<head>",
                 '<meta charset="utf-8">',
                 '<meta name="viewport" content="width=device-width, '
                 'initial-scale=1">',
                 "<title>%s</title>" % html.escape(title),
                 "<style>", kit_css, "</style>"]
        if options:
            guard_ids = list(rest)
            guard = ", ".join("#%s[hidden]" % t for t in guard_ids)
            parts += ["<style>", CHROME_CSS,
                      "/* A toggled element's hidden state wins over "
                      "any display rule its\n   dress carries — the "
                      "flip, not the stylesheet, decides. */",
                      "%s { display: none !important; }" % guard,
                      "</style>"]
        parts += ["</head>", "<body>"]
        if options:
            parts.append(build_bar(options, study))
        parts.append(body)
        if options:
            parts.append("<script>")
            parts.append(SCRIPT_TEMPLATE.replace(
                "/*__STUDY__*/", json.dumps(study)))
            parts.append("</script>")
        parts += ["</body>", "</html>"]
        document = "\n".join(parts) + "\n"
        violations = external_references(document)
        if violations:
            raise ExportError(
                "external reference(s) in the artifact: %s"
                % "; ".join(v[:90] for v in violations[:10]))
        out = args.out or (args.repo / "var" / "handover"
                           / (slug + ".html"))
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(document, encoding="utf-8")
    except ExportError as exc:
        print("export: error: %s" % exc, file=sys.stderr)
        return 1
    print("exported %s (%d components, %d options, %d toggled targets)"
          % (out, len(assembler.used), len(options), len(rest)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
