"""Drills for the .mjs import validation in
tools/sync_spec_files.py: relative imports resolve against
synced or carried modules, and fixture text is never an import.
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


class SyncSpecFilesMjsTest(unittest.TestCase):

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

    def test_mjs_import_after_quote_bearing_regex_is_read(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            registry = self.build_mjs_tree(
                root, sync_dep=False,
                dep_exports="export function probe() {}\n"
                            "export function helper() {}\n")
            a = root / "canonical" / "tools" / "gate" / \
                "scanners" / "a.mjs"
            a.write_text(
                "const re = /'/;\n"
                'import { probe, helper } from '
                '"../population.mjs";\n',
                encoding="utf-8")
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

if __name__ == "__main__":
    unittest.main()
