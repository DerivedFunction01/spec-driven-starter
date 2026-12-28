"""Fixture tests for tools/instance_check.py (fictional projects)."""
import hashlib
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location(
    "instance_check", ROOT / "tools" / "instance_check.py")
MOD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MOD)

CORE = """# Fictional core

- Rule alpha (widget-alpha): the widget stands at scale 4 by default.

- Rule beta (widget-beta): the gizmo never relaxes.
"""


def entry(kind, sentinel, against, value="x", item="widget-alpha",
          module="core.md"):
    return {"anchor": {"module": module, "item": item},
            "sentinel": sentinel, "kind": kind,
            "summary": f"fictional {kind} entry", "value": value,
            "basis": "fixture record, tests/platform", "against": against}


def stamp(text, sentinel):
    return MOD.block_hash(MOD.block_at(text, sentinel))


def registry(tmp_path, specs):
    canonical = tmp_path / "canonical"
    (canonical / "skills" / "fictional").mkdir(parents=True)
    (canonical / "skills" / "fictional" / "core.md").write_text(CORE)
    repo = tmp_path / "proj"
    root = repo / "instances"
    root.mkdir(parents=True)
    for skill, entries in specs.items():
        (root / f"{skill}.json").write_text(json.dumps(entries))
    return {"canonical_root": str(canonical),
            "skill_catalog": {"fictional":
                              ["skills/fictional/core.md"]},
            "targets": [{"name": "proj", "repo": str(repo),
                         "instance_root": "instances"}]}


def test_non_spec_json_in_area_is_skipped(tmp_path):
    reg = registry(tmp_path, {"fictional": []})
    root = Path(reg["targets"][0]["repo"]) / "instances"
    (root / "regression_cases.json").write_text('{"cases": []}')
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert lines == ["proj fictional: 0 current, 0 redundant, "
                     "0 overridden, 0 orphaned"]


def test_four_states(tmp_path):
    alpha = stamp(CORE, "widget-alpha")
    entries = [
        entry("declare", "widget-alpha", alpha, value=4),
        entry("new-item", "widget-beta", "0" * 64),
        entry("revise-item", "widget-beta", "0" * 64,
              item="widget-beta"),
        entry("declare", "widget-gone", "0" * 64, item="widget-gone"),
    ]
    reg = registry(tmp_path, {"fictional": entries})
    lines = MOD.check_target(reg, "proj")
    summary = lines[0]
    assert "1 current" in summary
    assert "1 redundant" in summary
    assert "1 overridden" in summary
    assert "1 orphaned" in summary
    view = (tmp_path / "proj" / "instances"
            / "fictional.extensions.md").read_text()
    assert "State: redundant" in view
    assert "fictional new-item entry" in view


def test_declare_absorbed_by_value(tmp_path):
    entries = [entry("declare", "widget-alpha", "0" * 64, value=4)]
    reg = registry(tmp_path, {"fictional": entries})
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert "1 redundant" in lines[0]


def test_bad_entry_fields_named(tmp_path):
    bad = entry("declare", "widget-alpha", "x")
    del bad["basis"]
    reg = registry(tmp_path, {"fictional": [bad]})
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert any("bad-entry" in ln for ln in lines)


def test_no_root_and_no_specs(tmp_path):
    reg = {"canonical_root": str(tmp_path), "skill_catalog": {},
           "targets": [{"name": "bare", "repo": str(tmp_path)}]}
    assert "no instance root" in MOD.check_target(reg, "bare")[0]
    reg["targets"][0]["instance_root"] = "instances"
    assert "no extension specs" in MOD.check_target(reg, "bare")[0]


BOUND_CORE = """# Fictional instance core

- The per-entry effort bound slot (per-entry-effort-bound): a spec
  written against this core carries a declare entry against the
  slot's sentinel, stating the bound on one entry's cure.
"""


def bound_registry(tmp_path, entries):
    canonical = tmp_path / "canonical"
    core_dir = canonical / "skills" / "review" / "instance_extension"
    core_dir.mkdir(parents=True)
    (core_dir / "SKILL.md").write_text(BOUND_CORE)
    repo = tmp_path / "proj"
    root = repo / "instances"
    root.mkdir(parents=True)
    (root / "instance_extension.json").write_text(json.dumps(entries))
    return {"canonical_root": str(canonical),
            "skill_catalog": {"instance_extension":
                              ["skills/review/instance_extension/SKILL.md"]},
            "targets": [{"name": "proj", "repo": str(repo),
                         "instance_root": "instances"}]}


def test_effort_bound_declaration_computes(tmp_path):
    against = stamp(BOUND_CORE, "per-entry-effort-bound")
    bound = entry("declare", "per-entry-effort-bound", against,
                  value="2 passes", item="per-entry-effort-bound",
                  module="SKILL.md")
    reg = bound_registry(tmp_path, [bound])
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert "1 current" in lines[0]
    assert not any("missing-declaration" in ln for ln in lines)


def test_missing_effort_bound_declaration_findings(tmp_path):
    other = entry("new-item", "widget-gone", "0" * 64,
                  item="widget-gone", module="SKILL.md")
    reg = bound_registry(tmp_path, [other])
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert any("missing-declaration" in ln
               and "per-entry-effort-bound" in ln for ln in lines)


def test_leg_silent_for_unlisted_skill(tmp_path):
    reg = registry(tmp_path, {"fictional": []})
    lines = MOD.check_target(reg, "proj", write_views=False)
    assert not any("missing-declaration" in ln for ln in lines)
