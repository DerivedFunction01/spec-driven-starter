"""Drills for tools/sync_spec_files.py: drift is reported
in check mode, --apply copies canonical bytes over the
drifted copy, and a missing registry is a clean refusal.
"""

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[2] / "tools" / \
    "sync_spec_files.py"


def build_tree(root: Path) -> Path:
    canonical = root / "canonical"
    (canonical / "skills" / "demo").mkdir(parents=True)
    (canonical / "skills" / "demo" / "SKILL.md").write_text(
        "canonical\n", encoding="utf-8")
    repo = root / "consumer"
    (repo / "docs" / "demo").mkdir(parents=True)
    (repo / "docs" / "demo" / "SKILL.md").write_text(
        "stale\n", encoding="utf-8")
    registry = {
        "canonical_root": str(canonical),
        "targets": [{
            "name": "consumer",
            "repo": str(repo),
            "files": [
                {"source": "skills/demo/SKILL.md",
                 "dest": "docs/demo/SKILL.md"},
                {"source": "skills/demo/SKILL.md",
                 "dest": "docs/demo/ABSENT.md"},
            ],
        }],
    }
    registry_path = root / "registry.json"
    registry_path.write_text(json.dumps(registry),
                             encoding="utf-8")
    return registry_path


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        [sys.executable, str(SCRIPT), *args],
        capture_output=True, text=True, timeout=60)


class SyncSpecFilesTest(unittest.TestCase):
    def test_check_reports_drift_and_missing(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = build_tree(Path(tmp))
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn("drift consumer:docs/demo/SKILL.md",
                          result.stdout)
            self.assertIn("missing-dest consumer:docs/demo/"
                          "ABSENT.md", result.stdout)

    def test_apply_refuses_a_dirty_target(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = build_tree(Path(tmp))
            repo = Path(tmp) / "consumer"
            subprocess.run(["git", "init", "-q", str(repo)],
                           check=True)
            subprocess.run(["git", "-C", str(repo), "add", "-A"],
                           check=True)
            subprocess.run(
                ["git", "-C", str(repo), "-c", "user.email=t@t",
                 "-c", "user.name=t", "commit", "-qm", "base"],
                check=True)
            dest = repo / "docs" / "demo" / "SKILL.md"
            dest.write_text("work in progress\n", encoding="utf-8")
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 1)
            self.assertIn("target-dirty consumer:docs/demo/SKILL.md",
                          result.stdout)
            self.assertEqual(dest.read_text(encoding="utf-8"),
                             "work in progress\n")
            absent = repo / "docs" / "demo" / "ABSENT.md"
            self.assertFalse(absent.exists())

    def test_check_names_a_dirty_target_without_apply(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = build_tree(Path(tmp))
            repo = Path(tmp) / "consumer"
            subprocess.run(["git", "init", "-q", str(repo)],
                           check=True)
            subprocess.run(["git", "-C", str(repo), "add", "-A"],
                           check=True)
            subprocess.run(
                ["git", "-C", str(repo), "-c", "user.email=t@t",
                 "-c", "user.name=t", "commit", "-qm", "base"],
                check=True)
            dest = repo / "docs" / "demo" / "SKILL.md"
            dest.write_text("work in progress\n", encoding="utf-8")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn("target-dirty consumer:docs/demo/SKILL.md",
                          result.stdout)
            self.assertEqual(dest.read_text(encoding="utf-8"),
                             "work in progress\n")

    def test_target_filter_scopes_the_run(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = build_tree(Path(tmp))
            data = json.loads(registry.read_text(encoding="utf-8"))
            other = Path(tmp) / "other"
            (other / "docs" / "demo").mkdir(parents=True)
            (other / "docs" / "demo" / "SKILL.md").write_text(
                "stale\n", encoding="utf-8")
            data["targets"].append({
                "name": "other", "repo": str(other),
                "files": [{"source": "skills/demo/SKILL.md",
                           "dest": "docs/demo/SKILL.md"}]})
            registry.write_text(json.dumps(data), encoding="utf-8")
            result = run("--registry", str(registry),
                         "--target", "consumer")
            self.assertIn("drift consumer:docs/demo/SKILL.md",
                          result.stdout)
            self.assertNotIn("other:docs/demo/SKILL.md",
                             result.stdout)
            result = run("--registry", str(registry),
                         "--target", "other")
            self.assertIn("drift other:docs/demo/SKILL.md",
                          result.stdout)
            self.assertNotIn("consumer:", result.stdout)
            result = run("--registry", str(registry),
                         "--target", "nope")
            self.assertEqual(result.returncode, 1)
            self.assertIn("unknown-target nope", result.stdout)

    def test_apply_syncs_then_check_is_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = build_tree(Path(tmp))
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0)
            dest = Path(tmp) / "consumer" / "docs" / "demo" / \
                "SKILL.md"
            self.assertEqual(dest.read_text(encoding="utf-8"),
                             "canonical\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 0)
            self.assertIn("2 ok", result.stdout)

    def build_import_tree(self, root: Path, sync_dep: bool,
                          carry_dep: bool) -> Path:
        canonical = root / "canonical"
        pkg = canonical / "pkg"
        pkg.mkdir(parents=True)
        (pkg / "__init__.py").write_text("", encoding="utf-8")
        (pkg / "dep.py").write_text("X = 1\n", encoding="utf-8")
        (pkg / "main.py").write_text(
            "from pkg.dep import X\n", encoding="utf-8")
        repo = root / "consumer"
        (repo / "pkg").mkdir(parents=True)
        (repo / "pkg" / "__init__.py").write_text(
            "", encoding="utf-8")
        (repo / "pkg" / "main.py").write_text(
            "from pkg.dep import X\n", encoding="utf-8")
        if carry_dep:
            (repo / "pkg" / "dep.py").write_text(
                "X = 1\n", encoding="utf-8")
        files = [{"source": "pkg/__init__.py",
                  "dest": "pkg/__init__.py"},
                 {"source": "pkg/main.py", "dest": "pkg/main.py"}]
        if sync_dep:
            files.append({"source": "pkg/dep.py",
                          "dest": "pkg/dep.py"})
        registry = {"canonical_root": str(canonical),
                    "targets": [{"name": "consumer",
                                 "repo": str(repo),
                                 "files": files}]}
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return registry_path

    def test_missing_import_is_a_problem(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_import_tree(
                Path(tmp), sync_dep=False, carry_dep=False)
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn("missing-import consumer:pkg/main.py "
                          "imports pkg.dep", result.stdout)

    def test_carried_dependency_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_import_tree(
                Path(tmp), sync_dep=False, carry_dep=True)
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 0, result.stdout)

    def test_synced_dependency_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_import_tree(
                Path(tmp), sync_dep=True, carry_dep=False)
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 0, result.stdout)

    def build_skill_tree(self, root: Path,
                         skills: list) -> Path:
        canonical = root / "canonical"
        for skill in ("alpha", "beta"):
            folder = canonical / "skills" / skill
            folder.mkdir(parents=True)
            (folder / "SKILL.md").write_text(
                f"{skill}\n", encoding="utf-8")
            (folder / "skill.yaml").write_text(
                "---\n", encoding="utf-8")
        repo = root / "consumer"
        repo.mkdir(parents=True)
        registry = {
            "canonical_root": str(canonical),
            "skill_catalog": {
                "alpha": ["skills/alpha/SKILL.md",
                          "skills/alpha/skill.yaml"],
                "beta": ["skills/beta/SKILL.md",
                         "skills/beta/skill.yaml"],
            },
            "targets": [{
                "name": "consumer",
                "repo": str(repo),
                "skill_root": "docs/skills",
                "skills": skills,
                "files": [],
            }],
        }
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return registry_path

    def test_only_selected_skills_sync(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_skill_tree(Path(tmp), ["alpha"])
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            repo = Path(tmp) / "consumer"
            landed = repo / "docs" / "skills" / "alpha" / \
                "SKILL.md"
            self.assertEqual(landed.read_text(encoding="utf-8"),
                             "alpha\n")
            self.assertFalse(
                (repo / "docs" / "skills" / "beta").exists())
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("2 ok", result.stdout)

    def test_grouped_catalog_path_syncs_to_grouped_dest(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            canonical = root / "canonical"
            folder = canonical / "skills" / "research" / "alpha"
            folder.mkdir(parents=True)
            (folder / "SKILL.md").write_text(
                "alpha\n", encoding="utf-8")
            (folder / "skill.yaml").write_text(
                "---\n", encoding="utf-8")
            repo = root / "consumer"
            repo.mkdir(parents=True)
            registry = {
                "canonical_root": str(canonical),
                "skill_catalog": {
                    "alpha": [
                        "skills/research/alpha/SKILL.md",
                        "skills/research/alpha/skill.yaml"],
                },
                "targets": [{
                    "name": "consumer",
                    "repo": str(repo),
                    "skill_root": "docs/skills",
                    "skills": ["alpha"],
                    "files": [],
                }],
            }
            registry_path = root / "registry.json"
            registry_path.write_text(json.dumps(registry),
                                     encoding="utf-8")
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            landed = repo / "docs" / "skills" / "research" / \
                "alpha" / "SKILL.md"
            self.assertEqual(landed.read_text(encoding="utf-8"),
                             "alpha\n")
            self.assertFalse(
                (repo / "docs" / "skills" / "alpha").exists())
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("2 ok", result.stdout)

    def test_grouped_skill_carried_dependency_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            canonical = root / "canonical"
            core = canonical / "skills" / "design" / "alpha" / \
                "pkg"
            core.mkdir(parents=True)
            (core / "__init__.py").write_text(
                "", encoding="utf-8")
            (core / "dep.py").write_text("X = 1\n",
                                         encoding="utf-8")
            (core / "main.py").write_text(
                "from .dep import X\n", encoding="utf-8")
            folder = canonical / "skills" / "design" / "alpha"
            (folder / "SKILL.md").write_text(
                "alpha\n", encoding="utf-8")
            repo = root / "consumer"
            carried = repo / "docs" / "skills" / "design" / \
                "alpha" / "pkg"
            carried.mkdir(parents=True)
            (carried / "dep.py").write_text("X = 1\n",
                                            encoding="utf-8")
            registry = {
                "canonical_root": str(canonical),
                "skill_catalog": {
                    "alpha": [
                        "skills/design/alpha/SKILL.md",
                        "skills/design/alpha/pkg/__init__.py",
                        "skills/design/alpha/pkg/main.py"],
                },
                "targets": [{
                    "name": "consumer",
                    "repo": str(repo),
                    "skill_root": "docs/skills",
                    "skills": ["alpha"],
                    "files": [],
                }],
            }
            registry_path = root / "registry.json"
            registry_path.write_text(json.dumps(registry),
                                     encoding="utf-8")
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertNotIn("missing-import", result.stdout)

    def build_mjs_tree(self, root: Path, sync_dep: bool,
                       dep_exports: str) -> Path:
        canonical = root / "canonical"
        gate = canonical / "tools" / "gate"
        (gate / "scanners").mkdir(parents=True)
        (gate / "population.mjs").write_text(
            dep_exports, encoding="utf-8")
        (gate / "scanners" / "a.mjs").write_text(
            'import { probe, helper } from "../population.mjs";\n',
            encoding="utf-8")
        files = [{"source": "tools/gate/scanners/a.mjs",
                  "dest": "tools/gate/scanners/a.mjs"}]
        if sync_dep:
            files.append({"source": "tools/gate/population.mjs",
                          "dest": "tools/gate/population.mjs"})
        registry = {"canonical_root": str(canonical), "targets": [{
            "name": "consumer", "repo": str(root / "consumer"),
            "files": files}]}
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return registry_path

    def test_mjs_missing_module_is_a_problem(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_tree(
                Path(tmp), sync_dep=False,
                dep_exports="export function probe() {}\n"
                            "export function helper() {}\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn(
                "missing-import consumer:tools/gate/scanners/a.mjs "
                "imports ../population.mjs "
                "(tools/gate/population.mjs)", result.stdout)

    def test_mjs_synced_module_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_tree(
                Path(tmp), sync_dep=True,
                dep_exports="export function probe() {}\n"
                            "export function helper() {}\n")
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertNotIn("missing-import", result.stdout)

    def test_mjs_missing_export_is_a_problem(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_tree(
                Path(tmp), sync_dep=True,
                dep_exports="export function probe() {}\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn(
                "imports helper from ../population.mjs "
                "— tools/gate/population.mjs does not export it",
                result.stdout)

    def build_mjs_local_tree(self, root: Path, leg_imports: str,
                             dep_exports: str) -> Path:
        registry = self.build_mjs_tree(
            root, sync_dep=True, dep_exports=dep_exports)
        repo = root / "consumer"
        leg_dir = repo / "tools" / "gate" / "scanners" / "local"
        leg_dir.mkdir(parents=True)
        (leg_dir / "leg.mjs").write_text(
            f'import {{ {leg_imports} }} from '
            f'"../../population.mjs";\n', encoding="utf-8")
        return registry

    def test_local_importer_satisfied_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_local_tree(
                Path(tmp), leg_imports="probe",
                dep_exports="export function probe() {}\n"
                            "export function helper() {}\n")
            result = run("--registry", str(registry))
            self.assertNotIn("missing-import", result.stdout)

    def test_local_importer_missing_export_is_a_problem(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_local_tree(
                Path(tmp), leg_imports="probe, discoverPackDirs",
                dep_exports="export function probe() {}\n"
                            "export function helper() {}\n")
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn(
                "missing-import consumer:tools/gate/scanners/"
                "local/leg.mjs imports discoverPackDirs from "
                "../../population.mjs — tools/gate/population.mjs "
                "does not export it", result.stdout)

    def test_synced_importer_not_double_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_mjs_tree(
                Path(tmp), sync_dep=True,
                dep_exports="export function probe() {}\n")
            result = run("--registry", str(registry))
            line = ("imports helper from ../population.mjs "
                    "— tools/gate/population.mjs does not export it")
            self.assertEqual(result.stdout.count(line), 1)

    def build_graph_tree(self, root: Path) -> Path:
        canonical = root / "canonical"
        (canonical / "backend").mkdir(parents=True)
        (canonical / "backend" / "__init__.py").write_text(
            "", encoding="utf-8")
        (canonical / "backend" / "dep.py").write_text(
            "X = 1\n", encoding="utf-8")
        alpha = canonical / "skills" / "alpha"
        alpha.mkdir(parents=True)
        (alpha / "SKILL.md").write_text("alpha\n",
                                        encoding="utf-8")
        (alpha / "run.py").write_text(
            "from backend.dep import X\n", encoding="utf-8")
        (alpha / "helper.py").write_text(
            "Y = 1\n", encoding="utf-8")
        beta = canonical / "skills" / "beta"
        beta.mkdir(parents=True)
        (beta / "SKILL.md").write_text("beta\n", encoding="utf-8")
        (beta / "run.py").write_text(
            "from backend.dep import X\n"
            "from skills.alpha.helper import Y\n",
            encoding="utf-8")
        gamma = canonical / "skills" / "gamma"
        gamma.mkdir(parents=True)
        (gamma / "SKILL.md").write_text("gamma\n",
                                        encoding="utf-8")
        (gamma / "population.mjs").write_text(
            "export function probe() {}\n", encoding="utf-8")
        repo = root / "consumer"
        leg = repo / "skills" / "gamma" / "local" / "leg.mjs"
        leg.parent.mkdir(parents=True)
        leg.write_text(
            'import { probe } from "../population.mjs";\n',
            encoding="utf-8")
        registry = {
            "canonical_root": str(canonical),
            "skill_catalog": {
                "alpha": ["skills/alpha/SKILL.md",
                          "skills/alpha/run.py",
                          "skills/alpha/helper.py"],
                "beta": ["skills/beta/SKILL.md",
                         "skills/beta/run.py"],
                "gamma": ["skills/gamma/SKILL.md",
                          "skills/gamma/population.mjs"],
            },
            "targets": [{
                "name": "consumer", "repo": str(repo),
                "skill_root": "skills",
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

    def test_graph_needs_marks_unreached_carriage(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_graph_tree(Path(tmp))
            result = run("--registry", str(registry),
                         "--needs", "consumer")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("needs consumer:backend/dep.py",
                          result.stdout)
            self.assertIn("needs consumer:skills/alpha/SKILL.md",
                          result.stdout)
            self.assertIn(
                "unreached consumer:skills/alpha/run.py",
                result.stdout)

    def test_graph_dependents_cross_skill_and_local(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_graph_tree(Path(tmp))
            result = run("--registry", str(registry),
                         "--dependents", "backend/dep.py")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("dependent file:skills/alpha/run.py",
                          result.stdout)
            self.assertIn("dependent file:skills/beta/run.py",
                          result.stdout)
            result = run("--registry", str(registry),
                         "--dependents", "gamma")
            self.assertIn(
                "dependent local:consumer:skills/gamma/local/"
                "leg.mjs", result.stdout)
            self.assertIn("dependent target:consumer",
                          result.stdout)

    def test_graph_impact_lines_and_empty(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_graph_tree(Path(tmp))
            result = run("--registry", str(registry),
                         "--impact", "consumer:alpha")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "impact consumer:alpha — remaining "
                "skills/beta/run.py reaches "
                "skills/alpha/helper.py", result.stdout)
            result = run("--registry", str(registry),
                         "--impact", "consumer:gamma")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "impact consumer:gamma — local "
                "skills/gamma/local/leg.mjs imports "
                "skills/gamma/population.mjs", result.stdout)
            result = run("--registry", str(registry),
                         "--impact", "consumer:beta")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("impact consumer:beta — none",
                          result.stdout)

    def test_graph_cycle_is_convicted(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            canonical = root / "canonical"
            cyc = canonical / "skills" / "cyc"
            cyc.mkdir(parents=True)
            (cyc / "SKILL.md").write_text("cyc\n",
                                          encoding="utf-8")
            (cyc / "x.py").write_text(
                "from skills.cyc.y import Y\n", encoding="utf-8")
            (cyc / "y.py").write_text(
                "from skills.cyc.x import X\n", encoding="utf-8")
            registry = {
                "canonical_root": str(canonical),
                "skill_catalog": {"cyc": [
                    "skills/cyc/SKILL.md", "skills/cyc/x.py",
                    "skills/cyc/y.py"]},
                "targets": [{
                    "name": "consumer",
                    "repo": str(root / "consumer"),
                    "skill_root": "skills", "skills": ["cyc"],
                    "files": []}],
            }
            registry_path = root / "registry.json"
            registry_path.write_text(json.dumps(registry),
                                     encoding="utf-8")
            result = run("--registry", str(registry_path),
                         "--graph")
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn("import-cycle", result.stdout)
            self.assertIn("skills/cyc/x.py", result.stdout)
            self.assertIn("skills/cyc/y.py", result.stdout)

    def test_unknown_skill_is_a_problem(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_skill_tree(Path(tmp), ["gamma"])
            result = run("--registry", str(registry))
            self.assertEqual(result.returncode, 1)
            self.assertIn("unknown-skill consumer:gamma",
                          result.stdout)

    def test_skill_dest_override_is_honored(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry = self.build_skill_tree(Path(tmp), ["alpha"])
            data = json.loads(registry.read_text(encoding="utf-8"))
            data["targets"][0]["skill_dest_overrides"] = \
                {"alpha": "docs/qa/alpha"}
            registry.write_text(json.dumps(data), encoding="utf-8")
            result = run("--registry", str(registry), "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            landed = Path(tmp) / "consumer" / "docs" / "qa" / \
                "alpha" / "SKILL.md"
            self.assertEqual(landed.read_text(encoding="utf-8"),
                             "alpha\n")

    def test_grouped_skill_dest_override_stands_verbatim(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            canonical = root / "canonical"
            folder = canonical / "skills" / "research" / "alpha"
            folder.mkdir(parents=True)
            (folder / "SKILL.md").write_text(
                "alpha\n", encoding="utf-8")
            repo = root / "consumer"
            repo.mkdir(parents=True)
            registry = {
                "canonical_root": str(canonical),
                "skill_catalog": {
                    "alpha": ["skills/research/alpha/SKILL.md"],
                },
                "targets": [{
                    "name": "consumer",
                    "repo": str(repo),
                    "skill_root": "docs/skills",
                    "skill_dest_overrides":
                        {"alpha": "docs/qa/alpha"},
                    "skills": ["alpha"],
                    "files": [],
                }],
            }
            registry_path = root / "registry.json"
            registry_path.write_text(json.dumps(registry),
                                     encoding="utf-8")
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            landed = repo / "docs" / "qa" / "alpha" / "SKILL.md"
            self.assertEqual(landed.read_text(encoding="utf-8"),
                             "alpha\n")
            self.assertFalse(
                (repo / "docs" / "skills" / "research").exists())
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("1 ok", result.stdout)

    def build_carriage_tree(self, root: Path,
                            skills: list[str]) -> tuple[Path, Path]:
        canonical = root / "canonical"
        for group, name in (("research", "alpha"),
                            ("design", "gamma")):
            folder = canonical / "skills" / group / name
            folder.mkdir(parents=True)
            (folder / "SKILL.md").write_text(
                f"{name}\n", encoding="utf-8")
        repo = root / "consumer"
        repo.mkdir(parents=True)
        registry = {
            "canonical_root": str(canonical),
            "skill_catalog": {
                "alpha": ["skills/research/alpha/SKILL.md"],
                "gamma": ["skills/design/gamma/SKILL.md"],
            },
            "targets": [{
                "name": "consumer",
                "repo": str(repo),
                "skill_root": "docs/skills",
                "skills": skills,
                "files": [],
            }],
        }
        registry_path = root / "registry.json"
        registry_path.write_text(json.dumps(registry),
                                 encoding="utf-8")
        return repo, registry_path

    def test_flat_copy_beside_grouped_dest_is_unregistered(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo, registry_path = self.build_carriage_tree(
                Path(tmp), ["alpha"])
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            flat = repo / "docs" / "skills" / "alpha"
            flat.mkdir(parents=True)
            (flat / "SKILL.md").write_text(
                "alpha\n", encoding="utf-8")
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "unregistered-carriage "
                "consumer:docs/skills/alpha", result.stdout)

    def test_flat_copy_removed_reads_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo, registry_path = self.build_carriage_tree(
                Path(tmp), ["alpha"])
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            flat = repo / "docs" / "skills" / "alpha"
            flat.mkdir(parents=True)
            (flat / "SKILL.md").write_text(
                "alpha\n", encoding="utf-8")
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 1, result.stdout)
            (flat / "SKILL.md").unlink()
            flat.rmdir()
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("1 ok", result.stdout)
            self.assertNotIn("unregistered-carriage",
                             result.stdout)

    def test_unregistered_skill_copy_standing_is_convicted(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo, registry_path = self.build_carriage_tree(
                Path(tmp), ["alpha"])
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            stray = repo / "docs" / "skills" / "design" / "gamma"
            stray.mkdir(parents=True)
            (stray / "SKILL.md").write_text(
                "gamma\n", encoding="utf-8")
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 1, result.stdout)
            self.assertIn(
                "unregistered-carriage "
                "consumer:docs/skills/design/gamma",
                result.stdout)

    def test_non_catalog_directory_under_skill_root_is_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            repo, registry_path = self.build_carriage_tree(
                Path(tmp), ["alpha"])
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            local = repo / "docs" / "skills" / "repo-local"
            local.mkdir(parents=True)
            (local / "SKILL.md").write_text(
                "local\n", encoding="utf-8")
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertNotIn("unregistered-carriage",
                             result.stdout)

    def test_override_dest_outside_skill_root_is_clean(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            repo, registry_path = self.build_carriage_tree(
                root, ["alpha"])
            registry = json.loads(
                registry_path.read_text(encoding="utf-8"))
            registry["targets"][0]["skill_dest_overrides"] = \
                {"alpha": "docs/qa/alpha"}
            registry_path.write_text(json.dumps(registry),
                                     encoding="utf-8")
            result = run("--registry", str(registry_path),
                         "--apply")
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertTrue(
                (repo / "docs" / "qa" / "alpha"
                 / "SKILL.md").is_file())
            result = run("--registry", str(registry_path))
            self.assertEqual(result.returncode, 0, result.stdout)
            self.assertIn("1 ok", result.stdout)
            self.assertNotIn("unregistered-carriage",
                             result.stdout)

    def test_missing_registry_refuses(self):
        result = run("--registry", "/nonexistent/spec-sync.json")
        self.assertEqual(result.returncode, 2)
        self.assertIn("spec-sync.example.json", result.stdout)


if __name__ == "__main__":
    unittest.main()
