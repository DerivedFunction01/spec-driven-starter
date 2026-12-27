"""Drills for the loop_design checklist recompute closures: a fictional
loop commission's design record, its five recompute acts recomputed from
the record's own fields and matched to its stated verdicts."""

import hashlib
import unittest
from fractions import Fraction
from pathlib import Path

TEMPLATE = (
    Path(__file__).resolve().parents[1]
    / "skills/review/loop_design/templates/design-record.md"
)

CLOSED_BY_RECOMPUTE = "recompute-closed"
CLOSED_BY_JUDGMENT = "judgment-closed"
INCOMPLETE = "incomplete"

PROBE_FIELDS = (
    "register_total",
    "task_length_p50",
    "task_length_p90",
    "horizon_read",
    "checkpoint_fraction",
    "round_length",
    "checkpoint_interval",
    "custody_hash",
    "served_total",
    "unserved_total",
    "oldest_unserved_age",
    "output_digest",
    "exit_status",
)


def fictional_record():
    evaluation = ["case-e1: intake sorting", "case-e2: boundary pricing",
                  "case-e3: stale reference"]
    regression = ["case-r1: forgotten tail item",
                  "case-r2: single-axis capture"]
    digest = lambda text: hashlib.sha256(text.encode()).hexdigest()
    return {
        "register_counts": {"open": 12, "in_service": 5, "closed": 30,
                            "parked": 3},
        "register_total": 50,
        "scheduling": {
            "aging_function": "priority rises by one per round waited",
            "axis_weights": "share proportional to open weighted debt",
            "debt_unit": "one item-round of wait",
            "starvation_bound": "six rounds unserved",
            "per_item_stopping_rule": "the item's declared exit condition",
            "task_length_p50": 40,
            "task_length_p90": 95,
            "horizon_read": 120,
            "checkpoint_fraction": "1/4",
            "round_length": 120,
            "checkpoint_interval": 30,
        },
        "frozen_sets": {
            "evaluation": {"contents": evaluation,
                           "custody_hash": digest("\n".join(evaluation))},
            "regression": {"contents": regression,
                           "custody_hash": digest("\n".join(regression))},
        },
        "telemetry_ledger": [
            {"axis": "intake", "served": 14, "unserved": 2,
             "oldest_unserved_age": 3},
            {"axis": "dispatch", "served": 9, "unserved": 4,
             "oldest_unserved_age": 6},
            {"axis": "closure", "served": 21, "unserved": 0,
             "oldest_unserved_age": 0},
        ],
        "telemetry_stated": {"served_total": 44, "unserved_total": 6,
                             "oldest_unserved_age": 6},
        "rehearsals": [
            {"kind": "dry round", "executed_output": "fixture-run-1.log",
             "output_digest": digest("dry round output"),
             "exit_status": 0},
            {"kind": "rollback rehearsal",
             "executed_output": "fixture-run-2.log",
             "output_digest": digest("rollback output"),
             "exit_status": 0},
            {"kind": "probe round", "executed_output": "fixture-run-3.log",
             "output_digest": digest("probe round output"),
             "exit_status": 0},
        ],
        "judgments": {act: {"ruling": "adequate as designed",
                            "ruled_by": "fictional chair"}
                      for act in (1, 3, 5, 7, 9, 11, 12)},
        "verdicts": {2: CLOSED_BY_RECOMPUTE, 4: CLOSED_BY_RECOMPUTE,
                     6: CLOSED_BY_RECOMPUTE, 8: CLOSED_BY_RECOMPUTE,
                     10: CLOSED_BY_RECOMPUTE,
                     **{act: CLOSED_BY_JUDGMENT
                        for act in (1, 3, 5, 7, 9, 11, 12)}},
        "design_verdict": "complete",
    }


def recompute_register(record):
    total = sum(record["register_counts"].values())
    return CLOSED_BY_RECOMPUTE if total == record["register_total"] \
        else INCOMPLETE


def recompute_sizing(record):
    s = record["scheduling"]
    fields = ("aging_function", "axis_weights", "debt_unit",
              "starvation_bound", "per_item_stopping_rule")
    if any(not s[name] for name in fields):
        return INCOMPLETE
    interval = Fraction(s["checkpoint_fraction"]) * s["horizon_read"]
    if interval != s["checkpoint_interval"]:
        return INCOMPLETE
    if s["round_length"] > s["horizon_read"]:
        return INCOMPLETE
    if s["round_length"] % s["checkpoint_interval"]:
        return INCOMPLETE
    if s["round_length"] < s["task_length_p90"]:
        return INCOMPLETE
    if s["round_length"] - s["checkpoint_interval"] >= s["task_length_p90"]:
        return INCOMPLETE
    if s["task_length_p50"] > s["task_length_p90"]:
        return INCOMPLETE
    return CLOSED_BY_RECOMPUTE


def recompute_custody(record):
    for entry in record["frozen_sets"].values():
        digest = hashlib.sha256(
            "\n".join(entry["contents"]).encode()).hexdigest()
        if digest != entry["custody_hash"]:
            return INCOMPLETE
    return CLOSED_BY_RECOMPUTE


def recompute_telemetry(record):
    rows = record["telemetry_ledger"]
    stated = record["telemetry_stated"]
    produced = {
        "served_total": sum(r["served"] for r in rows),
        "unserved_total": sum(r["unserved"] for r in rows),
        "oldest_unserved_age": max(r["oldest_unserved_age"] for r in rows),
    }
    return CLOSED_BY_RECOMPUTE if produced == stated else INCOMPLETE


def recompute_rehearsal(record):
    kinds = {"dry round", "rollback rehearsal", "probe round"}
    seen = set()
    for entry in record["rehearsals"]:
        seen.add(entry["kind"])
        if not entry["executed_output"] or not entry["output_digest"]:
            return INCOMPLETE
        if entry["exit_status"] is None:
            return INCOMPLETE
    return CLOSED_BY_RECOMPUTE if seen == kinds else INCOMPLETE


def recompute_judgment(record, act):
    entry = record["judgments"].get(act, {})
    if entry.get("ruling") and entry.get("ruled_by"):
        return CLOSED_BY_JUDGMENT
    return INCOMPLETE


RECOMPUTES = {2: recompute_register, 4: recompute_sizing,
              6: recompute_custody, 8: recompute_telemetry,
              10: recompute_rehearsal}


def recompute_all(record):
    verdicts = {}
    for act in range(1, 13):
        if act in RECOMPUTES:
            verdicts[act] = RECOMPUTES[act](record)
        else:
            verdicts[act] = recompute_judgment(record, act)
    return verdicts


class TemplateFormTests(unittest.TestCase):
    def test_template_carries_every_probe_field(self):
        text = TEMPLATE.read_text(encoding="utf-8")
        for field in PROBE_FIELDS:
            self.assertIn(field, text)


class RecomputeClosureTests(unittest.TestCase):
    def test_fictional_record_closes_all_twelve_acts(self):
        record = fictional_record()
        self.assertEqual(recompute_all(record), record["verdicts"])

    def test_closing_verdict_follows_the_act_verdicts(self):
        record = fictional_record()
        verdicts = recompute_all(record)
        closing = "incomplete" if INCOMPLETE in verdicts.values() \
            else "complete"
        self.assertEqual(closing, record["design_verdict"])

    def test_register_total_mismatch_leaves_act_incomplete(self):
        record = fictional_record()
        record["register_total"] = 49
        self.assertEqual(recompute_register(record), INCOMPLETE)

    def test_sizing_arithmetic_mismatch_leaves_act_incomplete(self):
        record = fictional_record()
        record["scheduling"]["checkpoint_interval"] = 25
        self.assertEqual(recompute_sizing(record), INCOMPLETE)

    def test_round_past_the_horizon_leaves_act_incomplete(self):
        record = fictional_record()
        record["scheduling"]["round_length"] = 150
        self.assertEqual(recompute_sizing(record), INCOMPLETE)

    def test_tampered_frozen_set_leaves_act_incomplete(self):
        record = fictional_record()
        record["frozen_sets"]["regression"]["contents"].append(
            "case-r3: an unrecorded edit")
        self.assertEqual(recompute_custody(record), INCOMPLETE)

    def test_telemetry_count_mismatch_leaves_act_incomplete(self):
        record = fictional_record()
        record["telemetry_stated"]["unserved_total"] = 5
        self.assertEqual(recompute_telemetry(record), INCOMPLETE)

    def test_narrative_rehearsal_entry_leaves_act_incomplete(self):
        record = fictional_record()
        record["rehearsals"][1] = {
            "kind": "rollback rehearsal",
            "executed_output": "",
            "output_digest": "",
            "exit_status": None,
            "note": "the rollback was walked through and read sound",
        }
        self.assertEqual(recompute_rehearsal(record), INCOMPLETE)

    def test_unrecorded_judgment_leaves_act_incomplete(self):
        record = fictional_record()
        record["judgments"][9] = {"ruling": "", "ruled_by": ""}
        self.assertEqual(recompute_judgment(record, 9), INCOMPLETE)


if __name__ == "__main__":
    unittest.main()
