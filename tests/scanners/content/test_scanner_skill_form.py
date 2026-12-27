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
        files = {
            "skills/demo/SKILL.md": (
                f"Ruled on {ISO}, the gate runs.\n"
                "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
            )
        }
        findings = self.scan_tree(files)
        self.assertEqual(rules(findings), ["skill-form/iso-date"])
        self.assertEqual(findings[0].line, 1)

    def test_written_date_in_skill_fails(self):
        files = {
            "skills/demo/SKILL.md": (
                "Shipped in November 2026.\n"
                "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
            )
        }
        findings = self.scan_tree(files)
        self.assertEqual(rules(findings), ["skill-form/month-date"])

    def test_changelog_heading_fails(self):
        text = (
            "# Demo\n\n## Changelog\n\n- the gate moved\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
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
                files = {
                    "skills/demo/SKILL.md": (
                        text
                        + "\n## Governing rules\n\n"
                        "- Temporal contract: once-and-done.\n"
                    )
                }
                findings = self.scan_tree(files)
                self.assertEqual(rules(findings), ["skill-form/superseded-language"])

    def test_provenance_tag_fails(self):
        text = (
            "The gate runs before landing. Basis: external evidence.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/provenance-tag"])

    def test_tool_name_shape_fails(self):
        text = (
            "- Use `muse.connector_search` to find connectors.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])
        self.assertEqual(findings[0].line, 1)

    def test_platform_connector_label_fails(self):
        text = (
            "- Acme Slides (platform connector) imports a deck.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/environment-binding"])

    def test_platform_name_in_skill_fails(self):
        text = (
            "- The Claude agent runs the gate before landing.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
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
        line = (
            "- The Acme Agent runs `acme.exec` here.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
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
            "skills/demo/SKILL.md": (
                "- Read the file, then run the gate.\n"
                "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
            ),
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
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_clean_skill_passes(self):
        text = (
            "# Demo\n\n## When to use\n\n"
            "- Use when the gate must run before a landing.\n\n"
            "## Governing rules\n\n"
            "- Temporal contract: once-and-done.\n"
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
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_date_in_code_span_passes(self):
        text = (
            f"Match a stamp like `{ISO}` when parsing.\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_date_in_fenced_block_passes(self):
        text = (
            f"Example:\n\n```\nstamp = {ISO}\n```\n"
            "\n## Governing rules\n\n- Temporal contract: once-and-done.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_non_skill_prose_is_out_of_population(self):
        files = {
            "docs/note.md": f"Ruled on {ISO}.\n",
            "skills/demo/tool.py": f"# warmed on {ISO}\n",
        }
        findings = self.scan_tree(files)
        self.assertEqual(findings, [])

    def test_temporal_token_missing_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- The gate runs on the whole tree.\n\n"
            "## Procedure\n\n- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_token_in_procedure_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- The gate runs on the whole tree.\n\n"
            "## Procedure\n\n"
            "- Temporal contract: once-and-done.\n"
            "- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_once_and_done_passes(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- Temporal contract: once-and-done.\n"
            "- The gate runs on the whole tree.\n\n"
            "## Procedure\n\n- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_temporal_continuous_without_rotation_stopping_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- Temporal contract: continuous.\n\n"
            "## Procedure\n\n- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_continuous_with_rotation_stopping_passes(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- Temporal contract: continuous.\n\n"
            "## Procedure\n\n"
            "- Rotation: every open item stands read oldest first.\n"
            "- Stopping: a pass ends when its item closes.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_temporal_mixed_without_stopping_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- Temporal contract: mixed by part.\n\n"
            "## Procedure\n\n"
            "- Rotation: every open item stands read oldest first.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_token_in_fenced_block_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "```\n- Temporal contract: once-and-done.\n```\n\n"
            "## Procedure\n\n- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_token_in_code_span_fails(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- The declaration reads `Temporal contract: once-and-done.` "
            "in the form.\n\n"
            "## Procedure\n\n- Run the gate, then land.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract"])

    def test_temporal_unresolvable_structure_fails(self):
        text = "# Demo\n\n## Take the intake\n\n- Do the work in order.\n"
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(rules(findings), ["skill-form/temporal-contract-unresolved"])

    def test_temporal_companion_file_out_of_population(self):
        text = "# Demo\n\n## Governing rules\n\n- The gate runs.\n"
        findings = self.scan_tree({"skills/demo/checklists.md": text})
        self.assertEqual(findings, [])

    def test_temporal_stepped_procedure_passes(self):
        text = (
            "# Demo\n\n## Governing rules\n\n"
            "- Temporal contract: continuous.\n\n"
            "## Step 1 — Classify the job\n\n- Read the item.\n\n"
            "## Step 2 — Close the pass\n\n"
            "- Rotation: every open item stands read oldest first.\n"
            "- Stopping: a pass ends when its item closes.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_temporal_svg_graphics_form_passes(self):
        text = (
            "# Demo\n\n## When to use this skill\n\n"
            "- Use when a graphic must be drawn over a reference.\n\n"
            "## Governing rules\n\n"
            "1. **Draw over a measured reference.** The shipped "
            "graphic is drawn over the reference.\n"
            "2. **Verification is code.** Measures judge what "
            "prose cannot.\n\n"
            "- Temporal contract: mixed by part.\n\n"
            "## Drawing conventions\n\n"
            "- Colour is an assigned code, applied to one meaning.\n\n"
            "- Rotation: the loop binds every in-scope subject; a "
            "rule change re-sweeps all registered graphics.\n"
            "- Stopping: a subject exits on all bars passing plus "
            "two consecutive sub-threshold rounds, ceiling six.\n\n"
            "## Step 1 — Classify the job\n\n"
            "Record the subject and its reference.\n\n"
            "## Step 2 — Build the graphic\n\n"
            "Draw over the reference.\n\n"
            "## Anti-patterns\n\n- Drawing from imagination alone.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_temporal_numbered_heading_passes(self):
        text = (
            "# Demo\n\n## 2. Governing rules\n\n"
            "- Temporal contract: continuous.\n\n"
            "## 3. Procedure\n\n"
            "- Rotation: every open item stands read oldest first.\n"
            "- Stopping: a pass ends when its item closes.\n"
        )
        findings = self.scan_tree({"skills/demo/SKILL.md": text})
        self.assertEqual(findings, [])

    def test_current_tree_passes(self):
        self.assertEqual(scan(ROOT), [])


if __name__ == "__main__":
    unittest.main()
