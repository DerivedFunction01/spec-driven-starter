"""Drills for tools/install_skills.py: both skill formats and refusals."""

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / "tools" / "install_skills.py"
SKILL = "coding_plan"


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), *args], capture_output=True, text=True, timeout=60
    )


class InstallSkillsTest(unittest.TestCase):
    def test_manifest_format_copies_skills_byte_for_byte(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = run("--harness", "muse", "--dest", tmp)
            self.assertEqual(result.returncode, 0, result.stdout)
            for name in ("SKILL.md", "skill.yaml"):
                source = ROOT / "skills" / SKILL / name
                copied = Path(tmp) / SKILL / name
                self.assertEqual(copied.read_bytes(), source.read_bytes())

    def test_frontmatter_format_prefixes_name_and_description(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = run("--harness", "grok-bot", "--dest", tmp)
            self.assertEqual(result.returncode, 0, result.stdout)
            text = (Path(tmp) / SKILL / "SKILL.md").read_text(encoding="utf-8")
            body = (ROOT / "skills" / SKILL / "SKILL.md").read_text(encoding="utf-8")
            head, _, rest = text.partition("---\n# ")
            self.assertTrue(head.startswith('---\nname: "coding_plan"\ndescription: "'))
            self.assertEqual("# " + rest, body)
            self.assertFalse((Path(tmp) / SKILL / "skill.yaml").exists())

    def test_destination_inside_repo_is_refused(self):
        result = run("--harness", "grok-bot", "--dest", str(ROOT / "skills-out"))
        self.assertEqual(result.returncode, 2)
        self.assertIn("refused", result.stdout)
        self.assertFalse((ROOT / "skills-out").exists())

    def test_unknown_harness_writes_nothing(self):
        with tempfile.TemporaryDirectory() as tmp:
            result = run("--harness", "absent", "--dest", tmp)
            self.assertEqual(result.returncode, 1)
            self.assertEqual(list(Path(tmp).iterdir()), [])


if __name__ == "__main__":
    unittest.main()
