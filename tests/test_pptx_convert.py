"""Drills for pptx_stdlib.adapters.yaml_convert: comment carriage
(count in == count carried, exact placements, block-scalar content
never counted), format-level deep equality, and a built deck."""

import json
import sys
import tempfile
import unittest
import zipfile
from pathlib import Path
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "skills" / "design" / "ppt_design"))

import yaml

from pptx_stdlib.adapters import yaml_convert
from pptx_stdlib.core import build, specform

LONG_SUPPORT = (
    "A support line long enough to pass the hundred character prose "
    "threshold so the converter wraps it into lines and normalize "
    "joins it back exactly as written.")

DECK_YAML = """\
# Fixture deck head comment
deck:
  # About the deck mapping
  title: Fixture Deck # trailing on title
  notes_mode: talk
# Before the slides field
slides:
  # First slide comment
  - id: s1
    label: One
    part: main
    title: First slide
    body: |
      # content, not a comment
      Body text here.
    bullets: # trailing on the bullets field
      # Bullet list comment
      - Alpha
      - Beta # trailing on the item
  - id: s2
    label: Two
    part: main
    title: Second slide
    support: %s
""" % LONG_SUPPORT

THEME_YAML = """\
# Fixture theme comment
fonts:
  headline: Arial # trailing on headline
  body: Arial
colors:
  ink: "111111"
  bg: "FFFFFF"
  muted: "666666"
  surface: "EEEEEE"
  panel: "222222"
  panel_text: "FFFFFF"
sizes: {}
"""

# 8 comment lines in the deck source (the block-scalar line is
# content, not a ninth) plus 2 in the theme source.
EXPECTED_COMMENTS = 10


class ConvertFixtureTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        base = Path(self.tmp.name)
        self.repo = base / "repo"
        (self.repo / "content").mkdir(parents=True)
        (self.repo / "content" / "deck.yaml").write_text(
            DECK_YAML, encoding="utf-8")
        (self.repo / "theme.yaml").write_text(THEME_YAML, encoding="utf-8")
        self.out = base / "out"
        self.result = yaml_convert.convert(
            self.repo, self.out, config={"theme_file": "theme.yaml"})
        self.spec_json = json.loads(
            (self.out / "deck.json").read_text(encoding="utf-8"))

    def tearDown(self):
        self.tmp.cleanup()

    def test_comment_accounting_is_exact(self):
        self.assertEqual(self.result["comments_in"], EXPECTED_COMMENTS)
        self.assertEqual(self.result["comments_carried"],
                         EXPECTED_COMMENTS)

    def test_comment_placements(self):
        spec = self.spec_json
        self.assertEqual(spec["_about"], "Fixture deck head comment")
        self.assertEqual(spec["_field_notes"]["slides"],
                         "Before the slides field")
        self.assertEqual(spec["deck"]["_about"], "About the deck mapping")
        self.assertEqual(spec["deck"]["_field_notes"]["title"],
                         "trailing on title")
        slide = spec["slides"][0]
        self.assertEqual(slide["_about"], "First slide comment")
        self.assertEqual(slide["_field_notes"]["bullets"],
                         "trailing on the bullets field\n"
                         "Bullet list comment\ntrailing on the item")
        self.assertEqual(spec["theme"]["_about"], "Fixture theme comment")
        self.assertEqual(
            spec["theme"]["fonts"]["_field_notes"]["headline"],
            "trailing on headline")

    def test_block_scalar_content_is_not_a_comment(self):
        # The line rides as the body field's content, verbatim, and
        # appears in no reserved comment field anywhere in the spec.
        self.assertEqual(self.spec_json["slides"][0]["body"],
                         "# content, not a comment\nBody text here.\n")
        stack = [self.spec_json]
        while stack:
            node = stack.pop()
            if isinstance(node, dict):
                for key in ("_about", "_description"):
                    self.assertNotIn("content, not a comment",
                                     node.get(key, ""))
                for value in node.get("_field_notes", {}).values():
                    self.assertNotIn("content, not a comment", value)
                stack.extend(node.values())
            elif isinstance(node, list):
                stack.extend(node)

    def test_emitted_spec_is_in_wrapped_form(self):
        self.assertIsInstance(self.spec_json["slides"][1]["support"], list)

    def test_format_level_deep_equality(self):
        deck_doc = yaml.safe_load(DECK_YAML)
        expected = {"deck": deck_doc["deck"],
                    "theme": yaml.safe_load(THEME_YAML),
                    "slides": deck_doc["slides"]}
        self.assertEqual(specform.normalize(self.spec_json), expected)

    def test_converted_spec_builds_an_openable_deck(self):
        spec = build.load_spec(self.out / "deck.json")
        out_pptx = Path(self.tmp.name) / "deck.pptx"
        total = build.build_deck(spec, self.out / "assets", out_pptx)
        self.assertEqual(total, 2)
        with zipfile.ZipFile(out_pptx) as zf:
            self.assertIsNone(zf.testzip())
            parts = zf.namelist()
            self.assertIn("ppt/slides/slide1.xml", parts)
            self.assertIn("ppt/slides/slide2.xml", parts)
            for name in parts:
                if name.endswith((".xml", ".rels")):
                    ElementTree.fromstring(zf.read(name))


DIAGRAM_DECK_YAML = """\
deck:
  title: Diagram Deck
  notes_mode: talk
slides:
  - id: d1
    label: Diagram
    part: main
    title: Diagram slide
    exhibit:
      type: diagram
      diagram: flow
"""

DIAGRAM_THEME_YAML = """\
# Diagram theme comment
colors:
  ink: "111111" # trailing on ink
  accent: "FF8800" # trailing on accent
fonts:
  headline: Arial
  body: Arial
sizes: {}
"""

DIAGRAM_SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50">'
    '<rect fill="{{ink}}" stroke="{{accent}}" width="100" height="50"/>'
    "</svg>")


class DiagramThemeCommentTests(unittest.TestCase):
    """Regression: comments on theme colour entries inject a reserved
    dict into theme["colors"]; the token loop must skip that key."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        base = Path(self.tmp.name)
        self.repo = base / "repo"
        (self.repo / "content" / "diagrams").mkdir(parents=True)
        (self.repo / "content" / "deck.yaml").write_text(
            DIAGRAM_DECK_YAML, encoding="utf-8")
        (self.repo / "content" / "diagrams" / "flow.svg").write_text(
            DIAGRAM_SVG, encoding="utf-8")
        (self.repo / "theme.yaml").write_text(
            DIAGRAM_THEME_YAML, encoding="utf-8")
        self.out = base / "out"
        self.result = yaml_convert.convert(
            self.repo, self.out, config={"theme_file": "theme.yaml"})
        self.spec_json = json.loads(
            (self.out / "deck.json").read_text(encoding="utf-8"))

    def tearDown(self):
        self.tmp.cleanup()

    def test_conversion_succeeds_and_accounts_for_comments(self):
        # 1 head comment + 2 trailing colour comments, all in the theme.
        self.assertEqual(self.result["comments_in"], 3)
        self.assertEqual(self.result["comments_carried"], 3)
        self.assertEqual(self.result["slides"], 1)

    def test_colour_comments_land_in_the_colours_mapping(self):
        colors = self.spec_json["theme"]["colors"]
        self.assertEqual(colors["_field_notes"],
                         {"ink": "trailing on ink",
                          "accent": "trailing on accent"})

    def test_diagram_svg_carries_the_resolved_colours(self):
        svg = (self.out / "assets" / "diagrams" / "flow.svg") \
            .read_text(encoding="utf-8")
        self.assertIn('fill="#111111"', svg)
        self.assertIn('stroke="#FF8800"', svg)
        self.assertNotIn("{{", svg)

    def test_colours_are_all_strings_after_normalize(self):
        colors = specform.normalize(self.spec_json)["theme"]["colors"]
        self.assertEqual(colors, {"ink": "111111", "accent": "FF8800"})
        self.assertTrue(all(isinstance(v, str) for v in colors.values()))


if __name__ == "__main__":
    unittest.main()
