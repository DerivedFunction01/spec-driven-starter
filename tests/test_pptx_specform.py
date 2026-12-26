"""Drills for pptx_stdlib.core.specform: wrap/join exactness,
normalize's reserved-field stripping and (parent, field)-qualified
prose joining."""

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "skills" / "design" / "ppt_design"))

from pptx_stdlib.core import specform


class WrapProseTests(unittest.TestCase):
    def test_at_threshold_stays_a_string(self):
        s = "a" * specform.THRESHOLD
        self.assertEqual(specform.wrap_prose(s), s)

    def test_101_chars_wraps_and_rejoins_exactly(self):
        s = "a " * 50 + "b"
        self.assertEqual(len(s), 101)
        parts = specform.wrap_prose(s)
        self.assertIsInstance(parts, list)
        self.assertTrue(all(len(p) <= specform.THRESHOLD for p in parts))
        self.assertEqual("".join(parts), s)
        self.assertEqual(specform.join_prose(parts), s)

    def test_single_long_word_hard_splits(self):
        s = "z" * 250
        parts = specform.wrap_prose(s)
        self.assertEqual([len(p) for p in parts], [100, 100, 50])
        self.assertEqual("".join(parts), s)

    def test_multi_space_text_rejoins_exactly(self):
        s = "alpha  beta   gamma " * 8
        self.assertGreater(len(s), specform.THRESHOLD)
        parts = specform.wrap_prose(s)
        self.assertTrue(all(len(p) <= specform.THRESHOLD for p in parts))
        self.assertEqual("".join(parts), s)

    def test_join_prose_passes_scalars_through(self):
        self.assertEqual(specform.join_prose("plain"), "plain")


class NormalizeTests(unittest.TestCase):
    def test_reserved_fields_stripped_at_every_depth(self):
        spec = {
            "_about": "doc",
            "deck": {"title": "T", "_field_notes": {"title": "n"}},
            "slides": [{"title": "S",
                        "exhibit": {"_about": "e", "type": "statement",
                                    "parts": [{"label": "L",
                                               "_description": "d"}]}}],
        }
        out = specform.normalize(spec)

        def walk(node):
            if isinstance(node, dict):
                for key in node:
                    self.assertNotIn(key, specform.RESERVED_FIELDS)
                for value in node.values():
                    walk(value)
            elif isinstance(node, list):
                for value in node:
                    walk(value)

        walk(out)
        self.assertEqual(out["deck"]["title"], "T")
        self.assertEqual(out["slides"][0]["exhibit"]["parts"][0]["label"], "L")

    def test_prose_list_joins_under_registered_parent(self):
        spec = {"slides": [{"support": ["abc ", "def"]}]}
        out = specform.normalize(spec)
        self.assertEqual(out["slides"][0]["support"], "abc def")

    def test_same_field_under_unregistered_parent_does_not_join(self):
        spec = {"slides": [{"exhibit": {"support": ["abc ", "def"]}}]}
        out = specform.normalize(spec)
        self.assertEqual(out["slides"][0]["exhibit"]["support"],
                         ["abc ", "def"])

    def test_real_list_is_untouched(self):
        spec = {"slides": [{"bullets": ["one", "two"]}]}
        out = specform.normalize(spec)
        self.assertEqual(out["slides"][0]["bullets"], ["one", "two"])

    def test_table_cell_list_joins_at_cell_depth(self):
        spec = {"slides": [{"exhibit": {
            "type": "table",
            "rows": [[["abc ", "def"], "ghi"]]}}]}
        out = specform.normalize(spec)
        self.assertEqual(out["slides"][0]["exhibit"]["rows"],
                         [["abc def", "ghi"]])

    def test_wrap_then_normalize_round_trips(self):
        long_text = "alpha beta gamma delta " * 6
        spec = {"slides": [{"support": long_text, "bullets": ["one"]}],
                "deck": {"title": "T"}}
        wrapped = specform.wrap(spec)
        self.assertIsInstance(wrapped["slides"][0]["support"], list)
        self.assertEqual(specform.normalize(wrapped), spec)


if __name__ == "__main__":
    unittest.main()
