"""Sizing derivation drills for loop_design act 4: a fictional fixed
task-length distribution read against a fictional horizon curve, and
the design record template's act-4 fields matched to the derivation."""

import math
import re
import unittest
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "skills/review/loop_design/templates/design-record.md"
CHECKLIST = ROOT / "skills/review/loop_design/checklists.md"

DISTRIBUTION = [10, 15, 20, 25, 30, 40, 50, 60, 75, 90]
HORIZON_CURVE = {Fraction(1, 2): 45, Fraction(4, 5): 120,
                 Fraction(19, 20): 240}
RELIABILITY = Fraction(4, 5)
CHECKPOINT_FRACTION = Fraction(1, 4)

SIZING_FIELDS = {
    "task_length_p50",
    "task_length_p90",
    "horizon_read",
    "checkpoint_fraction",
    "checkpoint_interval",
    "round_length",
}


def percentile(values, fraction):
    ordered = sorted(values)
    rank = math.ceil(fraction * len(ordered))
    return ordered[rank - 1]


def derive_sizing(distribution, curve, reliability, fraction):
    sizing = {
        "task_length_p50": percentile(distribution, Fraction(1, 2)),
        "task_length_p90": percentile(distribution, Fraction(9, 10)),
        "horizon_read": curve[reliability],
        "checkpoint_fraction": fraction,
    }
    sizing["checkpoint_interval"] = fraction * sizing["horizon_read"]
    multiple = math.ceil(
        sizing["task_length_p90"] / sizing["checkpoint_interval"])
    sizing["round_length"] = multiple * sizing["checkpoint_interval"]
    return sizing


def act4_section(text):
    return text.split("## Act 4", 1)[1].split("## Act 5", 1)[0]


def normalized(text):
    return re.sub(r"\s+", " ", text)


class SizingDerivationTest(unittest.TestCase):
    def test_derivation_figures(self):
        sizing = derive_sizing(DISTRIBUTION, HORIZON_CURVE, RELIABILITY,
                               CHECKPOINT_FRACTION)
        self.assertEqual(sizing["task_length_p50"], 30)
        self.assertEqual(sizing["task_length_p90"], 75)
        self.assertEqual(sizing["horizon_read"], 120)
        self.assertEqual(sizing["checkpoint_interval"], 30)
        self.assertEqual(sizing["round_length"], 90)

    def test_derivation_relations(self):
        sizing = derive_sizing(DISTRIBUTION, HORIZON_CURVE, RELIABILITY,
                               CHECKPOINT_FRACTION)
        self.assertEqual(sizing["checkpoint_interval"],
                         sizing["checkpoint_fraction"]
                         * sizing["horizon_read"])
        self.assertEqual(
            sizing["round_length"] % sizing["checkpoint_interval"], 0)
        self.assertGreaterEqual(sizing["round_length"],
                                sizing["task_length_p90"])
        self.assertLess(sizing["round_length"]
                        - sizing["checkpoint_interval"],
                        sizing["task_length_p90"])
        self.assertLessEqual(sizing["round_length"],
                             sizing["horizon_read"])
        self.assertLessEqual(sizing["task_length_p50"],
                             sizing["task_length_p90"])


class TemplateFieldMatchTest(unittest.TestCase):
    def test_template_names_the_derivation_fields(self):
        section = act4_section(TEMPLATE.read_text(encoding="utf-8"))
        named = set(re.findall(r"^- `([a-z0-9_]+)`:",
                               section, re.MULTILINE))
        self.assertEqual(named & SIZING_FIELDS, SIZING_FIELDS)

    def test_template_states_the_derivation_forms(self):
        section = normalized(act4_section(TEMPLATE.read_text(
            encoding="utf-8")))
        self.assertIn("commissioning programme's task-length "
                      "distribution", section)
        self.assertIn("read from the measured horizon curve", section)
        self.assertIn("as a stated fraction of `horizon_read`", section)
        self.assertIn("`checkpoint_fraction` of `horizon_read`", section)
        self.assertIn("smallest whole multiple of "
                      "`checkpoint_interval` that covers "
                      "`task_length_p90`", section)

    def test_checklist_recompute_states_the_same_forms(self):
        section = normalized(act4_section(CHECKLIST.read_text(
            encoding="utf-8")))
        self.assertIn("`checkpoint_interval` equals "
                      "`checkpoint_fraction` of `horizon_read`", section)
        self.assertIn("whole multiple of `checkpoint_interval` covering "
                      "`task_length_p90`", section)


if __name__ == "__main__":
    unittest.main()
