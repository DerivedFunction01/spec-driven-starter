"""Drills for skills/handover/standalone_export/export.py: the fixture
repo exports, the named refusals, and the specimen census proof
(the comparison's form stands in the skill's Verification)."""

import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXPORTER = ROOT / "skills" / "handover" / "standalone_export" / "export.py"
STUDY = Path(os.environ.get(
    "STANDALONE_EXPORT_STUDY",
    Path(__file__).resolve().parents[2] / "steampowernj-analysis"
    / "services-index-upgrade-study.html"))


def run_export(*args):
    return subprocess.run(
        [sys.executable, str(EXPORTER), *args],
        capture_output=True, text=True, timeout=120)


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def build_fixture(repo):
    write(repo / "kit" / "kit.css",
          ".fixture { border: 1px solid #333; }\n")
    write(repo / "components" / "Alpha.html",
          '<section id="sec-alpha">\n<h2>Alpha</h2>\n'
          "<p>The alpha section body.</p>\n</section>\n")
    write(repo / "components" / "Beta.html",
          '<section id="sec-beta">\n<h2>Beta</h2>\n'
          "<p>The beta section body.</p>\n"
          '<div id="beta-extra">\n<p>Extra beta detail.</p>\n'
          "</div>\n</section>\n")
    write(repo / "components" / "Dirty.html",
          '<p>See <a href="https://example.invalid/x">elsewhere</a>.'
          "</p>\n")
    write(repo / "components" / "LoopA.html",
          "<p>a</p>\n<!-- @component LoopB -->\n")
    write(repo / "components" / "LoopB.html",
          "<p>b</p>\n<!-- @component LoopA -->\n")
    write(repo / "pages" / "index.html",
          "<h1>Fixture home</h1>\n<!-- @component Alpha -->\n"
          "<!-- @component Beta -->\n")
    write(repo / "pages" / "dirty.html",
          "<h1>Dirty</h1>\n<!-- @component Dirty -->\n")
    write(repo / "options.json", json.dumps({"options": [
        {"kind": "switch", "name": "extra", "label": "Beta extra",
         "effect": "Adds the extra detail block under the Beta "
                   "section.",
         "mode": "show", "targets": ["beta-extra"]},
        {"kind": "switch", "name": "noalpha",
         "label": "Alpha section off",
         "effect": "Removes the Alpha section from the page.",
         "mode": "hide", "targets": ["sec-alpha"],
         "short": "Alpha off"},
    ]}))


class FixtureExportTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self.tmp.name) / "repo"
        build_fixture(self.repo)
        self.out = Path(self.tmp.name) / "out.html"

    def tearDown(self):
        self.tmp.cleanup()

    def export_page(self, *extra):
        return run_export(
            "--repo", str(self.repo), "--page", "/",
            "--kit", str(self.repo / "kit" / "kit.css"),
            "-o", str(self.out), *extra)

    def test_page_export(self):
        result = self.export_page(
            "--options", str(self.repo / "options.json"))
        self.assertEqual(result.returncode, 0, result.stderr)
        text = self.out.read_text(encoding="utf-8")
        self.assertIn("The alpha section body.", text)
        self.assertIn("The beta section body.", text)
        self.assertIn("/* ==== kit kit.css ==== */", text)
        for name in ("extra", "noalpha"):
            tag = re.search(
                r'<input type="checkbox" data-toggle="%s"[^>]*>'
                % name, text)
            self.assertIsNotNone(tag, name)
            self.assertNotIn("checked", tag.group(0))
        self.assertIn("Adds the extra detail block under the Beta "
                      "section.", text)
        self.assertIn("Removes the Alpha section from the page.",
                      text)
        self.assertIn('<div id="beta-extra" hidden>', text)
        self.assertIn('<section id="sec-alpha">', text)
        self.assertIn("#beta-extra[hidden]", text)
        self.assertIn("#sec-alpha[hidden]", text)
        self.assertIn("nothing. The page exactly as it stands "
                      "today", text)
        self.assertIn('id="study-collapse"', text)
        self.assertIsNone(re.search(
            r'''(?:src|href)\s*=\s*["'](?:https?:)?//''', text))
        self.assertNotIn("<link", text)
        self.assertIsNone(re.search(r"<script[^>]*\bsrc\s*=", text))

    def test_component_set_export(self):
        result = run_export(
            "--repo", str(self.repo), "--components", "Alpha",
            "--kit", str(self.repo / "kit" / "kit.css"),
            "-o", str(self.out))
        self.assertEqual(result.returncode, 0, result.stderr)
        text = self.out.read_text(encoding="utf-8")
        self.assertIn("The alpha section body.", text)
        self.assertNotIn("The beta section body.", text)
        self.assertNotIn("study-bar", text)

    def test_default_output_path(self):
        result = run_export(
            "--repo", str(self.repo), "--page", "/",
            "--kit", str(self.repo / "kit" / "kit.css"))
        self.assertEqual(result.returncode, 0, result.stderr)
        landed = self.repo / "var" / "handover" / "index.html"
        self.assertTrue(landed.is_file())

    def test_choice_option(self):
        options = Path(self.tmp.name) / "choice-options.json"
        write(options, json.dumps({"options": [
            {"kind": "choice", "name": "layout",
             "label": "Layout", "choices": [
                 {"value": "split", "label": "Split",
                  "effect": "Split: both sections stand.",
                  "show": ["sec-alpha", "sec-beta"], "hide": []},
                 {"value": "alpha-only", "label": "Alpha only",
                  "effect": "Alpha only: the Beta section leaves.",
                  "show": ["sec-alpha"], "hide": ["sec-beta"]},
             ]},
        ]}))
        result = self.export_page("--options", str(options))
        self.assertEqual(result.returncode, 0, result.stderr)
        text = self.out.read_text(encoding="utf-8")
        self.assertIn('<input type="radio" name="layout" '
                      'value="split" checked>', text)
        self.assertIn('<p id="layout-effect">Split: both sections '
                      "stand.</p>", text)
        self.assertIn('<section id="sec-alpha">', text)
        self.assertIn('<section id="sec-beta">', text)
        study = json.loads(re.search(
            r"const STUDY = (\{[^\n]*\});", text).group(1))
        states = study["choices"][0]["states"]
        self.assertFalse(states["alpha-only"]["sec-alpha"])
        self.assertTrue(states["alpha-only"]["sec-beta"])

    def test_unresolvable_component_is_named(self):
        result = run_export(
            "--repo", str(self.repo), "--components", "Gamma",
            "--kit", str(self.repo / "kit" / "kit.css"),
            "-o", str(self.out))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("component not found: Gamma", result.stderr)
        self.assertFalse(self.out.exists())

    def test_missing_target_is_named(self):
        options = Path(self.tmp.name) / "bad-options.json"
        write(options, json.dumps({"options": [
            {"kind": "switch", "name": "ghost", "label": "Ghost",
             "effect": "Shows what is not there.", "mode": "show",
             "targets": ["nope"]},
        ]}))
        result = self.export_page("--options", str(options))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("nope", result.stderr)
        self.assertFalse(self.out.exists())

    def test_external_reference_is_refused(self):
        result = run_export(
            "--repo", str(self.repo), "--page", "/dirty",
            "--kit", str(self.repo / "kit" / "kit.css"),
            "-o", str(self.out))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("https://example.invalid/x", result.stderr)
        self.assertFalse(self.out.exists())

    def test_include_cycle_is_named(self):
        result = run_export(
            "--repo", str(self.repo), "--components", "LoopA",
            "--kit", str(self.repo / "kit" / "kit.css"),
            "-o", str(self.out))
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("include cycle", result.stderr)
        self.assertIn("LoopA", result.stderr)
        self.assertFalse(self.out.exists())


class Census(HTMLParser):
    """The structural census: heading, section ids in order, and
    the control bar's toggle set with labels and effect lines."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.h1 = None
        self.sections = []
        self.switches = []
        self.choices = []
        self._toggle = None
        self._toggle_depth = 0
        self._depth = 0
        self._capture = None
        self._buf = ""
        self._radio = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "div":
            self._depth += 1
            if "study-toggle" in a.get("class", "").split():
                self._toggle = {"switch": None, "seg": None}
                self._toggle_depth = self._depth
            elif ("study-seg" in a.get("class", "").split()
                    and self._toggle is not None):
                self._toggle["seg"] = {
                    "label": a.get("aria-label"), "radios": [],
                    "effect_id": None, "effect": None}
        if tag == "section":
            self.sections.append(a.get("id"))
        if tag == "h1" and self.h1 is None:
            self._capture, self._buf = "h1", ""
        if self._toggle is not None:
            if tag == "input" and a.get("data-toggle"):
                self._toggle["switch"] = {
                    "name": a["data-toggle"], "label": None,
                    "effect": None}
            elif tag == "input" and a.get("type") == "radio":
                self._toggle["seg"]["name"] = a.get("name")
                self._radio = {"value": a.get("value"),
                               "label": None,
                               "default": "checked" in a}
            elif tag == "span" and self._toggle["switch"] is not None:
                self._capture, self._buf = "switch-label", ""
            elif tag == "label":
                self._capture, self._buf = "radio-label", ""
            elif tag == "p":
                self._capture, self._buf = "effect", ""
                self._effect_id = a.get("id")

    def handle_data(self, data):
        if self._capture:
            self._buf += data

    def handle_endtag(self, tag):
        if tag == "h1" and self._capture == "h1":
            self.h1, self._capture = self._buf.strip(), None
        elif tag == "span" and self._capture == "switch-label":
            self._toggle["switch"]["label"] = self._buf.strip()
            self._capture = None
        elif tag == "label" and self._capture == "radio-label":
            if self._radio is not None:
                self._radio["label"] = self._buf.strip()
                self._toggle["seg"]["radios"].append(self._radio)
                self._radio = None
            self._capture = None
        elif tag == "p" and self._capture == "effect":
            if self._toggle["seg"] is not None:
                self._toggle["seg"]["effect_id"] = self._effect_id
                self._toggle["seg"]["effect"] = self._buf.strip()
            elif self._toggle["switch"] is not None:
                self._toggle["switch"]["effect"] = self._buf.strip()
            self._capture = None
        if tag == "div":
            if (self._toggle is not None
                    and self._depth == self._toggle_depth):
                if self._toggle["switch"] is not None:
                    self.switches.append(self._toggle["switch"])
                if self._toggle["seg"] is not None:
                    self.choices.append(self._toggle["seg"])
                self._toggle = None
            self._depth -= 1


def census(text):
    parser = Census()
    parser.feed(text)
    return parser


def choice_effects(study_text):
    """The study's per-choice effect lines, from its script."""
    block = re.search(r"CURE_EFFECT\s*=\s*\{(.*?)\};",
                      study_text, re.S).group(1)
    effects = {}
    for value, raw in re.findall(
            r'(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"', block):
        effects[value] = json.loads('"%s"' % raw)
    return effects


SWITCH_WIRING = {
    "table": ("show", ["tg-pricetable"]),
    "combined": ("show", ["tg-combined"]),
    "bands": ("show", ["tg-overview", "tg-process", "faq-cell",
                        "tg-cta"]),
    "span": ("show", ["tg-hero-badge"]),
    "nopricing": ("hide", ["pricing-card"]),
}

CHOICE_WIRING = {
    "standing": {"show": ["group-hero"], "hide": ["chead"]},
    "C": {"show": ["chead"], "hide": ["group-hero"]},
    "D": {"show": ["group-hero"], "hide": ["um-panel"]},
}

MIRROR_COMPONENTS = {
    "Hero": '<div class="pub-svc-hero" id="group-hero">\n'
            "<h1>Upholstery Cleaning</h1>\n"
            '<div id="tg-hero-badge" hidden></div>\n</div>\n'
            '<div id="chead" hidden>\n'
            "<h2>Choose Your Upholstery Cleaning Service</h2>\n"
            "</div>\n",
    "Overview": '<section class="pub-section" id="tg-overview" '
                "data-alt hidden>\n<h2>Professional Upholstery "
                "Cleaning</h2>\n</section>\n",
    "Process": '<section class="pub-section" id="tg-process" '
               "data-alt hidden>\n<h2>Our process</h2>\n"
               "</section>\n",
    "Member": '<section class="pub-section" id="band-member" '
              "data-alt>\n<h2>Choose Your Upholstery Cleaning "
              "Service</h2>\n"
              '<div id="um-panel"><p>The standing member panel.'
              "</p></div>\n"
              '<div id="tg-pricetable" hidden><p>The member price '
              "table.</p></div>\n"
              '<div id="tg-combined" hidden><p>The combined '
              "segment.</p></div>\n</section>\n",
    "Pricing": '<section class="pub-section" id="band-pricing" '
               "data-alt>\n"
               '<div id="pricing-card"><h3>Pricing</h3></div>\n'
               '<div id="faq-cell" hidden><p>Questions and '
               "answers.</p></div>\n</section>\n",
    "Related": '<section class="pub-section" id="band-related" '
               "data-alt>\n<h2>Related services</h2>\n"
               '<div id="tg-cta" hidden><p>Ready to book.</p>'
               "</div>\n</section>\n",
    "Reviews": '<section id="reviews" class="pub-section">\n'
               "<h2>Customer Results</h2>\n</section>\n"
               '<section class="sp-review-carousel" '
               'aria-label="Reviews">\n<p>Review cards.</p>\n'
               "</section>\n",
}


class SpecimenTest(unittest.TestCase):
    def test_study_form_reproduced(self):
        if not STUDY.is_file():
            self.fail("study of record not found: %s (set "
                      "STANDALONE_EXPORT_STUDY)" % STUDY)
        study_text = STUDY.read_text(encoding="utf-8")
        study = census(study_text)
        self.assertEqual(len(study.choices), 1)
        self.assertEqual(
            {s["name"] for s in study.switches},
            set(SWITCH_WIRING))
        group = study.choices[0]
        self.assertEqual(
            {r["value"] for r in group["radios"]},
            set(CHOICE_WIRING))
        effects = choice_effects(study_text)

        with tempfile.TemporaryDirectory() as tmp:
            repo = Path(tmp) / "mirror"
            write(repo / "kit.css", ".pub-section { margin: 0; }\n")
            for name, markup in MIRROR_COMPONENTS.items():
                write(repo / "components" / (name + ".html"), markup)
            write(repo / "pages" / "service.html", "".join(
                "<!-- @component %s -->\n" % name
                for name in MIRROR_COMPONENTS))
            options = {"options": []}
            for switch in study.switches:
                mode, targets = SWITCH_WIRING[switch["name"]]
                options["options"].append({
                    "kind": "switch", "name": switch["name"],
                    "label": switch["label"],
                    "effect": switch["effect"], "mode": mode,
                    "targets": targets})
            options["options"].append({
                "kind": "choice", "name": group["name"],
                "label": group["label"],
                "choices": [
                    {"value": r["value"], "label": r["label"],
                     "effect": effects[r["value"]],
                     "default": r["default"],
                     **CHOICE_WIRING[r["value"]]}
                    for r in group["radios"]]})
            options_path = Path(tmp) / "options.json"
            write(options_path, json.dumps(options))
            out = Path(tmp) / "study.html"
            result = run_export(
                "--repo", str(repo), "--page", "/service",
                "--kit", str(repo / "kit.css"),
                "--options", str(options_path), "-o", str(out))
            self.assertEqual(result.returncode, 0, result.stderr)
            text = out.read_text(encoding="utf-8")

        made = census(text)
        self.assertEqual(made.h1, study.h1)
        self.assertEqual(made.sections, study.sections)
        self.assertEqual(
            [(s["name"], s["label"], s["effect"])
             for s in made.switches],
            [(s["name"], s["label"], s["effect"])
             for s in study.switches])
        self.assertEqual(len(made.choices), 1)
        made_group = made.choices[0]
        self.assertEqual(made_group["name"], group["name"])
        self.assertEqual(made_group["label"], group["label"])
        self.assertEqual(
            [(r["value"], r["label"], r["default"])
             for r in made_group["radios"]],
            [(r["value"], r["label"], r["default"])
             for r in group["radios"]])
        self.assertEqual(made_group["effect_id"],
                         group["effect_id"])
        self.assertEqual(made_group["effect"], group["effect"])
        study_data = json.loads(re.search(
            r"const STUDY = (\{[^\n]*\});", text).group(1))
        self.assertEqual(
            study_data["choices"][0]["effects"], effects)
        self.assertIn('<section class="pub-section" id="tg-overview"'
                      " data-alt hidden>", text)
        self.assertIn('<div id="pricing-card">', text)
        self.assertIn('<div class="pub-svc-hero" id="group-hero">',
                      text)
        self.assertIn('<div id="chead" hidden>', text)
        self.assertIsNone(re.search(
            r'''(?:src|href)\s*=\s*["'](?:https?:)?//''', text))


if __name__ == "__main__":
    unittest.main()
