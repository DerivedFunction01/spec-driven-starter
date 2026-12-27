"""Drills for the autonomous_improvement_loop memory module: the round
record's cited read set equals memory.md's enumerated set, and its
retirement count equals the fixture ledger's transitions into retired."""

import re
import unittest
from pathlib import Path

MEMORY_MD = (Path(__file__).resolve().parents[1]
             / "skills/review/autonomous_improvement_loop/memory.md")

ROUND_RECORD = {
    "round": 9,
    "cited_read_set": [
        "round_ledger_latest_entry",
        "tried_ledger",
        "regression_failure_entries",
        "latest_audit_verdicts",
        "instance_declarations",
        "dispatch_ledger_figures",
        "latest_telemetry_record",
    ],
    "retirement_count": 3,
}
FIXTURE_TRANSITIONS = [
    {"item_id": "m1", "from_state": "active", "to_state": "consolidated"},
    {"item_id": "m2", "from_state": "consolidated", "to_state": "retired"},
    {"item_id": "m3", "from_state": "active", "to_state": "retired"},
    {"item_id": "m4", "from_state": "active", "to_state": "consolidated"},
    {"item_id": "m5", "from_state": "consolidated", "to_state": "retired"},
]


def enumerated_read_set():
    text = MEMORY_MD.read_text(encoding="utf-8")
    section = text.split("## Round-open read set", 1)[1]
    return re.findall(r"^- `([a-z_]+)`:", section, flags=re.M)


def retirement_count(transitions):
    return sum(1 for t in transitions if t["to_state"] == "retired")


class MemoryReadSetTest(unittest.TestCase):
    def test_cited_read_set_equals_the_enumerated_set(self):
        enumerated = enumerated_read_set()
        self.assertEqual(len(enumerated), 7)
        self.assertEqual(ROUND_RECORD["cited_read_set"], enumerated)

    def test_a_missing_citation_leaves_the_read_set_incomplete(self):
        enumerated = enumerated_read_set()
        cited = ROUND_RECORD["cited_read_set"][:-1]
        self.assertNotEqual(cited, enumerated)

    def test_retirement_count_equals_the_ledger_transitions(self):
        counted = retirement_count(FIXTURE_TRANSITIONS)
        self.assertEqual(counted, 3)
        self.assertEqual(ROUND_RECORD["retirement_count"], counted)


if __name__ == "__main__":
    unittest.main()
