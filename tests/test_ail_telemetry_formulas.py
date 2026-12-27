"""Drills for the autonomous_improvement_loop telemetry module:
the module's formulas run over the fictional fixed fixture in
telemetry.md and match every result the module states for it."""

import hashlib
import json
import re
import unittest
from pathlib import Path

TELEMETRY_MD = (Path(__file__).resolve().parents[1]
                / "skills/review/autonomous_improvement_loop/telemetry.md")


def load_module():
    text = TELEMETRY_MD.read_text(encoding="utf-8")
    fixture = json.loads(re.search(r"```json\n(.*?)```", text, re.S).group(1))
    results_block = re.search(r"```\n(served_by_axis.*?)```", text, re.S).group(1)
    stated = {}
    for line in results_block.strip().splitlines():
        key, value = line.split(" = ")
        stated[key.strip()] = value.strip()
    return fixture, stated


def compute(fixture):
    rnd = fixture["round"]
    rows = fixture["dispatch_rows"]
    out = {}
    axes = sorted({row["axis"] for row in rows})
    for axis in axes:
        out[f"served_by_axis.{axis}"] = str(sum(
            1 for row in rows
            if row["axis"] == axis and row["last_served_cycle"] == rnd))
        out[f"unserved_by_axis.{axis}"] = str(sum(
            1 for row in rows
            if row["axis"] == axis and row["pending"]
            and row["last_served_cycle"] != rnd))
    unserved_waits = [row["wait_cycles"] for row in rows
                      if row["pending"] and row["last_served_cycle"] != rnd]
    out["oldest_unserved_age"] = str(max(unserved_waits, default=0))
    for outcome in fixture["rule_outcomes"]:
        answered = outcome["answered"]
        rate = outcome["findings"] / answered if answered else 0
        out[f"violation_rate.{outcome['rule']}"] = str(rate)
    canonical = "\n".join(
        f"{key}={fixture['declarations'][key]}"
        for key in sorted(fixture["declarations"]))
    out["configuration_fingerprint"] = hashlib.sha256(
        canonical.encode()).hexdigest()
    out["retirement_count"] = str(fixture["retirement_transitions"])
    return out


class TelemetryFormulasTest(unittest.TestCase):
    def test_every_stated_result_matches_the_computation(self):
        fixture, stated = load_module()
        computed = compute(fixture)
        self.assertEqual(set(computed), set(stated))
        for key, value in stated.items():
            self.assertEqual(computed[key], value, key)


if __name__ == "__main__":
    unittest.main()
