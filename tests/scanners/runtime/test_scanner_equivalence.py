import json
import tempfile
import unittest
from datetime import date
from pathlib import Path

from backend.foundation.scanners.base import SEVERITY_ERROR, SEVERITY_NOTICE
from backend.foundation.scanners.runtime.equivalence import (
    _covers,
    _override_status,
    scan,
)

FUTURE = "2999-01-01"
PAST = "2000-01-01"


def write(root, relpath, text):
    path = Path(root) / relpath
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def entry(**overrides):
    base = {
        "rule": "living_dates",
        "scope": "living_dates/clean",
        "changer": "lane-a",
        "approver": "seat-b",
        "reason": "node form reworded; python form follows",
        "expires": FUTURE,
    }
    base.update(overrides)
    return base


def fake_root(tmp, node_findings, register=None):
    """A root with one twin fixture and a scripted Node twin."""
    write(tmp, "tools/gate/fixtures/living_dates/clean/tree/note.md", "plain\n")
    payload = {
        "name": "living_dates",
        "verdict": "FAIL" if node_findings else "PASS",
        "errors": len(node_findings),
        "notices": 0,
        "population": {},
        "findings": node_findings,
    }
    script = "console.log(JSON.stringify(" + json.dumps(payload) + "));\n"
    write(tmp, "tools/gate/scanners/living_dates.mjs", script)
    if register is not None:
        write(
            tmp,
            "tools/gate/equivalence-overrides.json",
            json.dumps({"overrides": register}),
        )
    return Path(tmp)


def errors(findings):
    return [f for f in findings if f.severity == SEVERITY_ERROR]


def notices(findings, rule):
    return [f for f in findings if f.severity == SEVERITY_NOTICE and f.rule == rule]


DIVERGENT = [
    {
        "rule": "living-dates/iso-date",
        "path": "note.md",
        "line": 1,
        "severity": "error",
    }
]


class OverrideStatusTests(unittest.TestCase):
    def test_complete_entry_is_ok(self):
        status, _detail = _override_status(entry(), date.today())
        self.assertEqual(status, "ok")

    def test_missing_field_is_void(self):
        broken = entry()
        del broken["approver"]
        status, detail = _override_status(broken, date.today())
        self.assertEqual(status, "invalid")
        self.assertIn("approver", detail)

    def test_approver_must_differ_from_changer(self):
        status, _detail = _override_status(entry(approver="lane-a"), date.today())
        self.assertEqual(status, "invalid")

    def test_past_expiry_is_expired(self):
        status, _detail = _override_status(entry(expires=PAST), date.today())
        self.assertEqual(status, "expired")

    def test_unparseable_expiry_is_void(self):
        status, _detail = _override_status(entry(expires="next spring"), date.today())
        self.assertEqual(status, "invalid")

    def test_non_object_entry_is_void(self):
        status, _detail = _override_status("text", date.today())
        self.assertEqual(status, "invalid")


class OverrideCoversTests(unittest.TestCase):
    def test_fixture_scope_covers(self):
        self.assertTrue(_covers(entry(), "living_dates", "living_dates/clean"))

    def test_rule_scope_covers(self):
        self.assertTrue(_covers(entry(scope="living_dates"), "living_dates", "x/y"))

    def test_other_rule_does_not_cover(self):
        self.assertFalse(_covers(entry(), "portability", "portability/clean"))


class EquivalenceScanTests(unittest.TestCase):
    def test_unarmed_root_reports_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(scan(Path(tmp)), [])

    def test_matching_verdicts_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(scan(fake_root(tmp, [])), [])

    def test_divergence_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            findings = scan(fake_root(tmp, DIVERGENT))
            found = errors(findings)
            self.assertEqual(len(found), 1)
            self.assertEqual(found[0].rule, "equivalence/divergence")
            self.assertIn("living_dates/clean", found[0].message)

    def test_complete_override_releases(self):
        with tempfile.TemporaryDirectory() as tmp:
            findings = scan(fake_root(tmp, DIVERGENT, register=[entry()]))
            self.assertEqual(errors(findings), [])
            self.assertEqual(len(notices(findings, "equivalence/override-applied")), 1)

    def test_changer_as_approver_does_not_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            register = [entry(approver="lane-a")]
            findings = scan(fake_root(tmp, DIVERGENT, register=register))
            self.assertEqual(len(errors(findings)), 1)
            self.assertEqual(len(notices(findings, "equivalence/override-invalid")), 1)

    def test_missing_field_does_not_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            broken = entry()
            del broken["reason"]
            findings = scan(fake_root(tmp, DIVERGENT, register=[broken]))
            self.assertEqual(len(errors(findings)), 1)

    def test_expired_override_does_not_release(self):
        with tempfile.TemporaryDirectory() as tmp:
            register = [entry(expires=PAST)]
            findings = scan(fake_root(tmp, DIVERGENT, register=register))
            self.assertEqual(len(errors(findings)), 1)
            self.assertEqual(len(notices(findings, "equivalence/override-expired")), 1)


if __name__ == "__main__":
    unittest.main()
