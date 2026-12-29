"""Drills for the sync tool's declared content
substitutions: a substituted copy reads clean, an
unsubstituted copy drifts, --apply writes substituted bytes.
"""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "tools" / \
    "sync_spec_files.py"


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), *args],
        capture_output=True, text=True, timeout=60)


class SyncSubstitutionsTest(unittest.TestCase):
    def build_substitution_tree(self, root: Path,
                                dest_text: str) -> Path:
        canonical = root / "canonical"
        (canonical / "harness").mkdir(parents=True)
        (canonical / "harness" / "connectors.md").write_text(
            "see skills/coding/coding_plan/ for the plan\n",
            encoding="utf-8")
        repo = root / "consumer"
        (repo / "harness").mkdir(parents=True)
        (repo / "harness" / "connectors.md").write_text(
            dest_text, encoding="utf-8")
        registry = {
            "canonical_root": str(canonical),
            "targets": [{
                "name": "consumer",
                "repo": str(repo),
                "files": [{"source": "harness/connectors.md",
                           "dest": "harness/connectors.md"}],
                "content_substitutions": [{
                    "file": "harness/connectors.md",
                    "replacements": [[
                        "skills/coding/coding_plan/",
                        "docs/skills/coding/coding_plan/"]],
                }],
            }],
        }
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return registry_path

    def test_declared_substitution_reads_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_substitution_tree(
                Path(tmp),
                "see docs/skills/coding/coding_plan/ for the "
                "plan\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 0)
            self.assertIn("1 ok", result.stdout)

    def test_unsubstituted_copy_drifts_and_apply_substitutes(
            self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_substitution_tree(
                Path(tmp),
                "see skills/coding/coding_plan/ for the plan\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn("drift consumer:harness/connectors.md",
                          result.stdout)
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0)
            dest = Path(tmp) / "consumer" / "harness" / \
                "connectors.md"
            self.assertEqual(
                dest.read_text(encoding="utf-8"),
                "see docs/skills/coding/coding_plan/ for the "
                "plan\n")


if __name__ == "__main__":
    unittest.main()
