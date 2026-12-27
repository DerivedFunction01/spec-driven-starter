"""Tests for the sync tool's --deregister verb: check and
apply forms, the impact refusal, and the composition with
the unregistered-carriage leg."""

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


class DeregisterTest(unittest.TestCase):
    def build_deregister_tree(self, root: Path) -> Path:
        canonical = root / "canonical"
        (canonical / "backend").mkdir(parents=True)
        (canonical / "backend" / "__init__.py").write_text(
            "", encoding="utf-8")
        (canonical / "backend" / "dep.py").write_text(
            "X = 1\n", encoding="utf-8")
        alpha = canonical / "skills" / "research" / "alpha"
        alpha.mkdir(parents=True)
        (alpha / "SKILL.md").write_text("alpha\n",
                                        encoding="utf-8")
        (alpha / "run.py").write_text(
            "from backend.dep import X\n", encoding="utf-8")
        (alpha / "helper.py").write_text("Y = 1\n",
                                         encoding="utf-8")
        beta = canonical / "skills" / "beta"
        beta.mkdir(parents=True)
        (beta / "SKILL.md").write_text("beta\n",
                                       encoding="utf-8")
        (beta / "run.py").write_text(
            "from skills.research.alpha.helper import Y\n",
            encoding="utf-8")
        for name in ("gamma", "delta"):
            folder = canonical / "skills" / name
            folder.mkdir(parents=True)
            (folder / "SKILL.md").write_text(
                f"{name}\n", encoding="utf-8")
        repo = root / "consumer"
        repo.mkdir(parents=True)
        registry = {
            "canonical_root": str(canonical),
            "skill_catalog": {
                "alpha": ["skills/research/alpha/SKILL.md",
                          "skills/research/alpha/run.py",
                          "skills/research/alpha/helper.py"],
                "beta": ["skills/beta/SKILL.md",
                         "skills/beta/run.py"],
                "gamma": ["skills/gamma/SKILL.md"],
                "delta": ["skills/delta/SKILL.md"],
            },
            "targets": [{
                "name": "consumer", "repo": str(repo),
                "skill_root": "docs/skills",
                "skills": ["alpha", "beta", "gamma"],
                "files": [
                    {"source": "backend/__init__.py",
                     "dest": "backend/__init__.py"},
                    {"source": "backend/dep.py",
                     "dest": "backend/dep.py"},
                ],
            }],
        }
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return registry_path

    def synced_tree(self, root: Path) -> Path:
        registry_path = self.build_deregister_tree(root)
        result = run("--registry", str(registry_path), "--apply")
        self.assertEqual(result.returncode, 0, result.stdout)
        return registry_path

    def registered_skills(self, registry_path: Path) -> list:
        data = json.loads(
            registry_path.read_text(encoding="utf-8"))
        return data["targets"][0]["skills"]

    def test_deregister_check_prints_carried_set_and_impact(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:gamma")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("deregister consumer:gamma",
                          result.stdout)
            self.assertIn("dest docs/skills/gamma",
                          result.stdout)
            self.assertIn("carried docs/skills/gamma/SKILL.md",
                          result.stdout)
            self.assertIn("impact consumer:gamma — none",
                          result.stdout)
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:alpha")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("dest docs/skills/research/alpha",
                          result.stdout)
            self.assertIn(
                "carried docs/skills/research/alpha/helper.py",
                result.stdout)
            self.assertIn(
                "impact consumer:alpha — remaining "
                "skills/beta/run.py reaches "
                "skills/research/alpha/helper.py", result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["alpha", "beta", "gamma"])
            repo = Path(tmp) / "consumer"
            self.assertTrue(
                (repo / "docs" / "skills" / "gamma").is_dir())
            self.assertTrue(
                (repo / "docs" / "skills" / "research" / "alpha")
                .is_dir())

    def test_deregister_check_not_carried_is_a_noop(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:delta")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("deregister consumer:delta",
                          result.stdout)
            self.assertIn("impact consumer:delta — none",
                          result.stdout)
            self.assertNotIn("carried docs", result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["alpha", "beta", "gamma"])

    def test_deregister_apply_refuses_on_impact(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:alpha",
                         "--apply")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "impact consumer:alpha — remaining "
                "skills/beta/run.py reaches "
                "skills/research/alpha/helper.py", result.stdout)
            self.assertIn("deregister-refused consumer:alpha",
                          result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["alpha", "beta", "gamma"])
            self.assertTrue(
                (Path(tmp) / "consumer" / "docs" / "skills"
                 / "research" / "alpha").is_dir())

    def test_deregister_apply_force_proceeds(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:alpha",
                         "--apply", "--force-with-impact")
            self.assertEqual(result.returncode, 0, result.stdout)
            impact_lines = [line for line in
                            result.stdout.splitlines()
                            if line.startswith("impact: ")]
            self.assertEqual(len(impact_lines), 1)
            self.assertIn(
                "skills/beta/run.py reaches "
                "skills/research/alpha/helper.py",
                impact_lines[0])
            self.assertIn("deregistered consumer:alpha",
                          result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["beta", "gamma"])
            repo = Path(tmp) / "consumer"
            self.assertFalse(
                (repo / "docs" / "skills" / "research" / "alpha")
                .exists())
            self.assertTrue(
                (repo / "docs" / "skills" / "beta").is_dir())

    def test_deregister_apply_removes_entry_and_deletes_dest(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:gamma",
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("deregistered consumer:gamma",
                          result.stdout)
            self.assertIn(
                "dest-deleted docs/skills/gamma (1 files)",
                result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["alpha", "beta"])
            repo = Path(tmp) / "consumer"
            self.assertFalse(
                (repo / "docs" / "skills" / "gamma").exists())
            self.assertTrue(
                (repo / "docs" / "skills" / "beta").is_dir())

    def test_deregister_apply_not_carried_errors(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:delta",
                         "--apply")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("not-carried consumer:delta",
                          result.stdout)
            self.assertEqual(
                self.registered_skills(registry_path),
                ["alpha", "beta", "gamma"])

    def test_deregister_restored_copy_is_unregistered(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry_path = self.synced_tree(Path(tmp))
            result = run("--registry", str(registry_path),
                         "--deregister", "consumer:gamma",
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            stray = Path(tmp) / "consumer" / "docs" / "skills" \
                / "gamma"
            stray.mkdir(parents=True)
            (stray / "SKILL.md").write_text(
                "gamma\n", encoding="utf-8")
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "unregistered-carriage "
                "consumer:docs/skills/gamma", result.stdout)


if __name__ == "__main__":
    unittest.main()
