"""Drills for the harness renderer: Muse parity, drift, and markers."""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from backend.foundation.harness_bindings import load_binding, load_vocabulary
from backend.foundation.harness_render import (
    render_binding_section,
    render_connectors_section,
    rendered_documents,
    replace_block,
)

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "tools" / "render_harness.py"

# The Muse table and connector bullets exactly as committed before
# the bindings existed; the rendered Muse sections must match them.
MUSE_TABLE = """## The Muse binding

Where a generic file names a capability, a Muse agent uses:

| Generic capability | Muse tool |
| --- | --- |
| Read a file | `muse.read` |
| Write a new file | `muse.write` |
| Edit a file in place | `muse.edit` |
| Run a shell command | `muse.exec` |
| Present a file in chat | an attachment line: `![<name>](sandbox://workspace/<path>)` |
| Offer tappable next actions | `muse.create_options` |
| Find a connector | `muse.connector_search` |
| Find a skill | `muse.skill_search` |
| Run the keeper bootstrap | a hosted hook running the keeper poller every 120 s |
"""

MUSE_BULLETS = """- The GitHub connector for reading and working with
  repositories, files, issues and pull requests when the
  codebase lives on GitHub.
- Use `muse.connector_search` to find other connectors and
  `muse.skill_search` to find related skills.
- If nothing here fits, look on the web for a maintained API
  or MCP server and set it up with the harness's
  custom-connector setup skill, or build a custom connector.
"""


def muse():
    return load_binding(ROOT / "harness" / "muse" / "binding.json")


class RenderHarnessTest(unittest.TestCase):
    def test_muse_table_matches_committed_rows(self):
        rendered = render_binding_section(muse(), load_vocabulary(ROOT))
        self.assertEqual(rendered, MUSE_TABLE)

    def test_muse_connector_bullets_match_committed_text(self):
        rendered = render_connectors_section(muse())
        self.assertEqual(rendered, "## Muse\n\n" + MUSE_BULLETS)

    def test_rendered_docs_carry_muse_text_verbatim(self):
        readme = (ROOT / "harness" / "README.md").read_text(encoding="utf-8")
        connectors = (ROOT / "harness" / "connectors.md").read_text(encoding="utf-8")
        self.assertIn(MUSE_TABLE, readme)
        self.assertIn(MUSE_BULLETS, connectors)

    def test_real_tree_has_no_drift(self):
        for relpath, current, rendered in rendered_documents(ROOT):
            self.assertEqual(rendered, current, relpath)

    def test_replace_block_needs_both_markers(self):
        self.assertIsNone(replace_block("no markers\n", "bindings", "x\n"))
        text = "a\n<!-- harness-render:x -->\nold\n<!-- /harness-render:x -->\nb\n"
        self.assertEqual(
            replace_block(text, "x", "new\n"),
            "a\n<!-- harness-render:x -->\nnew\n<!-- /harness-render:x -->\nb\n",
        )

    def test_drift_and_missing_markers_are_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "harness" / "demo").mkdir(parents=True)
            vocabulary = {"capabilities": {"file.read": {"label": "Read a file"}}}
            binding = {
                "id": "demo",
                "display": "Demo",
                "capabilities": {"file.read": {"form": "tool", "name": "demo.read"}},
            }
            (root / "harness" / "capabilities.json").write_text(
                json.dumps(vocabulary), encoding="utf-8"
            )
            (root / "harness" / "demo" / "binding.json").write_text(
                json.dumps(binding), encoding="utf-8"
            )
            (root / "harness" / "README.md").write_text(
                "<!-- harness-render:bindings -->\n"
                "stale\n<!-- /harness-render:bindings -->\n",
                encoding="utf-8",
            )
            documents = {
                path: (cur, new) for path, cur, new in rendered_documents(root)
            }
            current, rendered = documents["harness/README.md"]
            self.assertNotEqual(current, rendered)
            self.assertIn("| Read a file | `demo.read` |", rendered)
            self.assertIsNone(documents["harness/connectors.md"][1])

    def test_cli_reports_no_drift_on_real_tree(self):
        result = subprocess.run(
            [sys.executable, str(SCRIPT)], capture_output=True, text=True, timeout=60
        )
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn("ok harness/README.md", result.stdout)


if __name__ == "__main__":
    unittest.main()
