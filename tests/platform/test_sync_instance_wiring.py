"""The sync's post-apply instance check surfaces extension states
and never touches an extension file (fictional fixtures)."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = (Path(__file__).resolve().parents[2] / "tools"
          / "sync_spec_files.py")
CORE = "- Rule alpha (widget-alpha): the widget stands at scale 4.\n"


def build(root: Path) -> tuple[Path, Path]:
    canonical = root / "canonical"
    (canonical / "skills" / "fictional").mkdir(parents=True)
    (canonical / "skills" / "fictional" / "core.md").write_text(CORE)
    repo = root / "proj"
    (repo / "skills" / "fictional").mkdir(parents=True)
    (repo / "skills" / "fictional" / "core.md").write_text("stale\n")
    inst = repo / "instances"
    inst.mkdir()
    spec = [{"anchor": {"module": "core.md", "item": "widget-alpha"},
             "sentinel": "widget-alpha", "kind": "new-item",
             "summary": "fictional absorbed item", "value": "x",
             "basis": "fixture record", "against": "0" * 64}]
    spec_path = inst / "fictional.json"
    spec_path.write_text(json.dumps(spec))
    registry = {"canonical_root": str(canonical),
                "skill_catalog": {"fictional":
                                  ["skills/fictional/core.md"]},
                "targets": [{"name": "proj", "repo": str(repo),
                             "skill_root": "skills",
                             "skills": ["fictional"],
                             "instance_root": "instances",
                             "files": []}]}
    reg_path = root / "registry.json"
    reg_path.write_text(json.dumps(registry))
    return reg_path, spec_path


class SyncInstanceWiringTest(unittest.TestCase):
    def test_apply_surfaces_state_and_leaves_spec_untouched(self):
        with tempfile.TemporaryDirectory() as tmp:
            registry, spec_path = build(Path(tmp))
            before = spec_path.read_bytes()
            result = subprocess.run(
                [sys.executable, str(SCRIPT), "--apply", "--registry",
                 str(registry)], capture_output=True, text=True,
                timeout=60)
            self.assertIn("1 redundant", result.stdout)
            self.assertEqual(spec_path.read_bytes(), before)
            copied = (Path(tmp) / "proj" / "skills" / "fictional"
                      / "core.md").read_text()
            self.assertEqual(copied, CORE)


if __name__ == "__main__":
    unittest.main()
