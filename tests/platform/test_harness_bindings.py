"""Drills for the harness-binding loader and validator."""

import json
import tempfile
import unittest
from pathlib import Path

from backend.foundation.harness_bindings import (
    BindingError,
    load_bindings,
    load_vocabulary,
    token_patterns,
    validate_binding,
)

ROOT = Path(__file__).resolve().parents[2]

VOCABULARY = {
    "version": 1,
    "forms": ["tool", "markup", "convention", "none"],
    "capabilities": {
        "file.read": {"label": "Read a file", "required": True},
        "file.present": {"label": "Present a file", "required": True},
        "skill.find": {"label": "Find a skill", "required": False},
    },
}


def binding(**overrides):
    data = {
        "id": "demo",
        "display": "Demo",
        "version": 1,
        "skill_format": "manifest",
        "capabilities": {
            "file.read": {"form": "tool", "name": "demo.read"},
            "file.present": {"form": "markup", "text": "a link line"},
        },
    }
    data.update(overrides)
    return data


class HarnessBindingsTest(unittest.TestCase):
    def test_valid_binding_has_no_problems(self):
        self.assertEqual(validate_binding(binding(), VOCABULARY), [])

    def test_unknown_capability_is_refused(self):
        caps = dict(binding()["capabilities"], **{"x.y": {"form": "tool", "name": "a"}})
        problems = validate_binding(binding(capabilities=caps), VOCABULARY)
        self.assertEqual(problems, ["x.y: not in the vocabulary"])

    def test_missing_required_capability_is_refused(self):
        caps = {"file.read": {"form": "tool", "name": "demo.read"}}
        problems = validate_binding(binding(capabilities=caps), VOCABULARY)
        self.assertEqual(problems, ["file.present: required capability has no entry"])

    def test_none_without_fallback_is_refused(self):
        caps = dict(binding()["capabilities"], **{"skill.find": {"form": "none"}})
        problems = validate_binding(binding(capabilities=caps), VOCABULARY)
        self.assertEqual(problems, ["skill.find: a none entry requires a fallback"])

    def test_unknown_form_is_refused(self):
        caps = dict(binding()["capabilities"], **{"skill.find": {"form": "magic"}})
        problems = validate_binding(binding(capabilities=caps), VOCABULARY)
        self.assertEqual(len(problems), 1)
        self.assertIn("form must be one of", problems[0])

    def test_tool_without_name_and_bad_format_are_refused(self):
        caps = dict(binding()["capabilities"], **{"file.read": {"form": "tool"}})
        problems = validate_binding(
            binding(capabilities=caps, skill_format="zip", extra=1), VOCABULARY
        )
        self.assertIn("file.read: a tool entry requires name", problems)
        self.assertIn("unknown key extra", problems)
        self.assertTrue(any(p.startswith("skill_format") for p in problems))

    def test_token_patterns_match_declared_tokens_only(self):
        patterns = token_patterns(
            [binding(flag_tokens=["Acme Agent"], tool_prefixes=["acme."])]
        )

        def hit(text):
            return any(p.search(text) for p in patterns)

        self.assertTrue(hit("The Acme Agent reads it."))
        self.assertTrue(hit("call acme.read now"))
        self.assertFalse(hit("read the file"))

    def test_loader_skips_unreadable_and_rejects_bad_vocabulary(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "harness" / "good").mkdir(parents=True)
            (root / "harness" / "bad").mkdir(parents=True)
            (root / "harness" / "good" / "binding.json").write_text(
                json.dumps(binding()), encoding="utf-8"
            )
            (root / "harness" / "bad" / "binding.json").write_text(
                "{", encoding="utf-8"
            )
            (root / "harness" / "capabilities.json").write_text("[]", encoding="utf-8")
            self.assertEqual([b["id"] for b in load_bindings(root)], ["demo"])
            with self.assertRaises(BindingError):
                load_vocabulary(root)

    def test_real_bindings_validate(self):
        vocabulary = load_vocabulary(ROOT)
        found = load_bindings(ROOT)
        self.assertEqual({b["id"] for b in found} >= {"muse", "grok-bot"}, True)
        for item in found:
            self.assertEqual(validate_binding(item, vocabulary), [], item["id"])


if __name__ == "__main__":
    unittest.main()
