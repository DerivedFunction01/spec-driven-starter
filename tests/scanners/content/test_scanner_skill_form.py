import json
import tempfile
import unittest
from pathlib import Path

from backend.foundation.scanners.content.skill_form import scan

ROOT = Path(__file__).resolve().parents[3]
ISO = "2026" + "-11" + "-23"


def write(root, relpath, text):
    path = Path(root) / relpath
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def rules(findings):
    return sorted({finding.rule for finding in findings})


class SkillFormScannerTests(unittest.TestCase):
    def scan_tree(self, files):
        with tempfile.TemporaryDirectory() as tmp:
            for relpath, text in files.items():
                write(tmp, relpath, text)
            return scan(Path(tmp))

    def test_iso_date_in_skill_fails(self):
        files = {"skills/demo/SKILL.md": f"Ruled on {ISO}, the gate runs.\n"}
        findings = self.scan_tree(files)
        self.assertEqual(rules(findings), ["skill-form/iso-date"])
        self.assertEqual(findings[0].line, 1)

    def test_written_date_in_skill_fails(self):
        files = {"skills/demo/SKILL.md": "Shipped in November 2026.\n"}
        findings = self.scan_tree(files)
        self.assertEqual(rules(findings), ["skill-form/month-date"])

    def test_changelog_heading_fails(self):
        text = "# Demo\n\n## Changelog\n\n- the gate moved\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/changelog-heading"])

    def test_history_heading_fails(self):
        text = "# Demo\n\n## Revision history\n\n- the gate moved\n"
        findings = self.scan_tree({"skills/demo/notes.md": text})
        self.assertEqual(rules(findings), ["skill-form/changelog-heading"])

    def test_superseded_language_fails(self):
        specimens = [
            "The gate formerly ran by hand.\n",
            "A token was previously required here.\n",
            "The old key is no longer required.\n",
            "The build used to require a key.\n",
            "This rule was superseded by the gate.\n",
            "Under the earlier version, the gate ran by hand.\n",
        ]
        for text in specimens:
            with self.subTest(text=text):
                findings = self.scan_tree({"skills/demo/SKILL.md": text})
                self.assertEqual(rules(findings), ["skill-form/superseded-language"])

    def test_provenance_tag_fails(self):
        text = "The gate runs before landing. Basis: external evidence.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/provenance-tag"])

    def test_tool_name_shape_fails(self):
        text = "- Use `muse.connector_search` to find connectors.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])
        self.assertEqual(findings[0].line, 1)

    def test_platform_connector_label_fails(self):
        text = "- Acme Slides (platform connector) imports a deck.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])

    def test_platform_name_in_skill_fails(self):
        text = "- The Claude agent runs the gate before landing.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])

    def test_platform_name_in_docs_fails(self):
        text = "Horizons measured on Gemini put the cap higher.\n"
        findings = self.scan_tree({"docs/register.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])

    def test_binding_home_path_passes(self):
        text = "# Bindings\n\n- Claude reads a file with this tool.\n"
        findings = self.scan_tree({"docs/harness/bindings.md": text})
        self.assertEqual(findings, [])

    def test_declared_binding_token_fails_outside_harness(self):
        binding = json.dumps(
            {"id": "acme", "flag_tokens": ["Acme Agent"], "tool_prefixes": ["acme."]}
        )
        line = "- The Acme Agent runs `acme.exec` here.\n"
        files = {
            "harness/acme/binding.json": binding,
            "skills/demo/SKILL.md": line,
            "docs/harness/acme.md": line,
        }
        findings = self.scan_tree(files)
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])
        self.assertEqual([f.path for f in findings], ["skills/demo/SKILL.md"])

    def test_ordinary_word_tool_name_passes(self):
        binding = json.dumps(
            {
                "id": "plain",
                "capabilities": {"file.read": {"form": "tool", "name": "read"}},
            }
        )
        files = {
            "harness/plain/binding.json": binding,
            "skills/demo/SKILL.md": "- Read the file, then run the gate.\n",
        }
        self.assertEqual(self.scan_tree(files), [])

    def test_generic_docs_pass(self):
        text = "Horizons for frontier models run 50 to 110 minutes.\n"
        findings = self.scan_tree({"docs/register.md": text})
        self.assertEqual(findings, [])

    def test_generic_connector_template_passes(self):
        text = (
            "- A slides-delivery capability imports a finished "
            "deck into a slides service.\n"
            "- For anything else, set up a maintained API or MCP "
            "server as a custom connector, or build one.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_clean_skill_passes(self):
        text = (
            "# Demo\n\n## When to use\n\n"
            "- Use when the gate must run before a landing.\n\n"
            "## Governing rules\n\n"
            "- The gate runs on the whole tree.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_domain_terms_pass(self):
        text = (
            "- A plan carries a status of draft, complete, or superseded.\n"
            "- Record provenance and license for every seed.\n"
            "- The card for another artifact carries a changelog.\n"
            "- A device that starts carrying meaning is no longer a touch.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_date_in_code_span_passes(self):
        text = f"Match a stamp like `{ISO}` when parsing.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_date_in_fenced_block_passes(self):
        text = f"Example:\n\n```\nstamp = {ISO}\n```\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_non_skill_prose_is_out_of_population(self):
        files = {
            "docs/note.md": f"Ruled on {ISO}.\n",
            "skills/demo/tool.py": f"# warmed on {ISO}\n",
        }
        findings = self.scan_tree(files)
        self.assertEqual(findings, [])

    def test_current_tree_passes(self):
        self.assertEqual(scan(ROOT), [])


if __name__ == "__main__":
    unittest.main()
