"""Drills for the harness-binding scanner."""

import json
import tempfile
import unittest
from pathlib import Path

from backend.foundation.scanners.content.harness_binding import scan

ROOT = Path(__file__).resolve().parents[3]

VOCABULARY = {
    "forms": ["tool", "markup", "convention", "none"],
    "capabilities": {
        "file.read": {"label": "Read a file", "required": True},
        "skill.find": {"label": "Find a skill", "required": False},
    },
}

README = "<!-- harness-render:bindings -->\n<!-- /harness-render:bindings -->\n"
CONNECTORS = "<!-- harness-render:connectors -->\n<!-- /harness-render:connectors -->\n"


def binding(ident="demo", **overrides):
    data = {
        "id": ident,
        "display": ident.title(),
        "skill_format": "manifest",
        "flag_tokens": [ident.title()],
        "capabilities": {"file.read": {"form": "tool", "name": f"{ident}.read"}},
    }
    data.update(overrides)
    return data


def rules(findings):
    return sorted({finding.rule for finding in findings})


class HarnessBindingScannerTests(unittest.TestCase):
    def scan_tree(self, bindings, vocabulary=VOCABULARY, readme=README):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            harness = root / "harness"
            harness.mkdir()
            (harness / "capabilities.json").write_text(
                json.dumps(vocabulary), encoding="utf-8"
            )
            (harness / "README.md").write_text(readme, encoding="utf-8")
            (harness / "connectors.md").write_text(CONNECTORS, encoding="utf-8")
            for dirname, data in bindings.items():
                (harness / dirname).mkdir()
                text = data if isinstance(data, str) else json.dumps(data)
                (harness / dirname / "binding.json").write_text(text, encoding="utf-8")
            return scan(root)

    def test_real_tree_passes(self):
        self.assertEqual(scan(ROOT), [])

    def test_no_harness_folder_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assertEqual(scan(Path(tmp)), [])

    def test_rendered_tree_with_drift_fails(self):
        findings = self.scan_tree({"demo": binding()})
        self.assertEqual(rules(findings), ["harness-binding/render-drift"])

    def test_missing_markers_fail(self):
        findings = self.scan_tree({"demo": binding()}, readme="no markers\n")
        self.assertIn("harness-binding/missing-markers", rules(findings))

    def test_invalid_binding_fails(self):
        bad = binding(capabilities={"skill.find": {"form": "none"}})
        findings = self.scan_tree({"demo": bad})
        self.assertEqual(rules(findings), ["harness-binding/invalid"])
        messages = sorted(f.message for f in findings)
        self.assertEqual(
            messages,
            [
                "file.read: required capability has no entry",
                "skill.find: a none entry requires a fallback",
            ],
        )

    def test_id_mismatch_fails(self):
        findings = self.scan_tree({"other": binding("demo")})
        self.assertEqual(rules(findings), ["harness-binding/id-mismatch"])

    def test_duplicate_token_fails(self):
        first = binding("one", flag_tokens=["Shared"])
        second = binding("two", flag_tokens=["Shared"])
        findings = self.scan_tree({"one": first, "two": second})
        self.assertEqual(rules(findings), ["harness-binding/duplicate-token"])

    def test_unreadable_binding_and_vocabulary_fail(self):
        findings = self.scan_tree({"demo": "{"})
        self.assertEqual(rules(findings), ["harness-binding/unreadable"])
        findings = self.scan_tree({"demo": binding()}, vocabulary=[])
        self.assertEqual(rules(findings), ["harness-binding/vocabulary"])

    def test_empty_harness_folder_fails(self):
        findings = self.scan_tree({})
        self.assertEqual(rules(findings), ["harness-binding/no-binding"])


if __name__ == "__main__":
    unittest.main()
