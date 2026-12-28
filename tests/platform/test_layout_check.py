"""Layout check: structure verdicts over fabricated path sets."""
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location(
    "layout_check", Path(__file__).parents[2] / "tools" / "layout_check.py")
_lc = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_lc)

CATALOG = {
    "alpha_skill": ["skills/review/alpha_skill/SKILL.md",
                    "skills/review/alpha_skill/skill.yaml"],
    "beta_skill": ["skills/coding/beta_skill/SKILL.md",
                   "skills/coding/beta_skill/skill.yaml"],
}
BASE = {"AGENTS.md", "docs/roles.md",
        "skills/review/alpha_skill/SKILL.md",
        "skills/review/alpha_skill/skill.yaml"}


def carriage(**over):
    base = {"skill_root": "skills", "skills": ["alpha_skill"],
            "files": [], "gate": False, "gate_catalog": [],
            "instance_root": None, "roles": True}
    base.update(over)
    return base


def test_grouped_carriage_clean():
    assert _lc.check_carriage(set(BASE), carriage(), CATALOG) == []


def test_flat_placement_convicts():
    paths = (BASE - {"skills/review/alpha_skill/SKILL.md"}) | {
        "skills/alpha_skill/SKILL.md"}
    findings = _lc.check_carriage(paths, carriage(), CATALOG)
    assert any(f.startswith("skill-missing") for f in findings)
    assert any(f.startswith("unaccounted-skill") for f in findings)


def test_declared_own_skill_accounted():
    paths = BASE | {"skills/own_thing/SKILL.md",
                    "skills/own_thing/skill.yaml"}
    assert _lc.check_carriage(paths, carriage(
        own_skills=["skills/own_thing"]), CATALOG) == []
    findings = _lc.check_carriage(paths, carriage(), CATALOG)
    assert findings == ["unaccounted-skill: skills/own_thing"]


def test_override_destination_honored():
    paths = {"AGENTS.md", "docs/roles.md",
             "elsewhere/alpha_skill/SKILL.md",
             "elsewhere/alpha_skill/skill.yaml"}
    over = {"alpha_skill": "elsewhere/alpha_skill"}
    assert _lc.check_carriage(paths, carriage(
        skill_dest_overrides=over,
        override_consumers={"alpha_skill": "the qa area"}),
        CATALOG) == []


def test_gate_and_instance_forms():
    paths = BASE | {"tools/gate/check.mjs",
                    "docs/instances/alpha_skill.json"}
    ok = carriage(gate=True, gate_catalog=["tools/gate/check.mjs"],
                  instance_root="docs/instances",
                  instance_extensions=["alpha_skill"])
    assert _lc.check_carriage(paths, ok, CATALOG) == []
    findings = _lc.check_carriage(BASE, ok, CATALOG)
    assert any(f.startswith("gate-missing") for f in findings)
    assert any(f.startswith("instance-form") for f in findings)
    bad = paths | {"docs/instances/not_a_skill.json"}
    findings = _lc.check_carriage(bad, ok, CATALOG)
    assert any("not_a_skill" in f for f in findings)
    undeclared = carriage(instance_root="docs/instances")
    findings = _lc.check_carriage(paths, undeclared, CATALOG)
    assert any("instance_extensions undeclared" in f for f in findings)
    absent = carriage(instance_root="docs/instances",
                      instance_extensions=["alpha_skill", "beta_skill"])
    findings = _lc.check_carriage(paths, absent, CATALOG)
    assert any("declared spec absent" in f for f in findings)
    extra = carriage(instance_root="docs/instances",
                     instance_extensions=[])
    findings = _lc.check_carriage(paths, extra, CATALOG)
    assert any("undeclared spec stands" in f for f in findings)


def test_roles_place_required_unless_waived():
    paths = BASE - {"docs/roles.md"}
    findings = _lc.check_carriage(paths, carriage(), CATALOG)
    assert findings == ["roles-file: docs/roles.md missing"]
    assert _lc.check_carriage(paths, carriage(roles=False),
                               CATALOG) == []


def test_uncatalogued_skill_is_a_finding():
    findings = _lc.check_carriage(set(BASE), carriage(
        skills=["alpha_skill", "ghost_skill"]), CATALOG)
    assert findings == [
        "carriage: skill ghost_skill is not in the catalog"]


def test_own_skill_anatomy_checked():
    paths = BASE | {"skills/own_thing/SKILL.md"}
    assert _lc.check_carriage(paths, carriage(
        own_skills=["skills/own_thing"]), CATALOG) == []
    findings = _lc.check_carriage(BASE, carriage(
        own_skills=["skills/own_thing"]), CATALOG)
    assert findings == [
        "skill-missing: own skill at skills/own_thing lacks SKILL.md"]


def test_representation_sweep_and_exemption():
    paths = BASE | {"docs/qa/persona-cases.md",
                    "docs/LOOP-SPEC.md"}
    findings = _lc.check_carriage(paths, carriage(), CATALOG)
    assert "unaccounted-representation: docs/qa/persona-cases.md" \
        in findings
    assert "unaccounted-representation: docs/LOOP-SPEC.md" in findings
    assert _lc.check_carriage(paths, carriage(
        representation_exemptions=["docs/qa/persona-cases.md",
                                   "docs/LOOP-SPEC.md"]), CATALOG) == []


def test_override_without_consumer_is_a_finding():
    over = {"alpha_skill": "elsewhere/alpha_skill"}
    paths = {"AGENTS.md", "docs/roles.md",
             "elsewhere/alpha_skill/SKILL.md",
             "elsewhere/alpha_skill/skill.yaml"}
    findings = _lc.check_carriage(paths, carriage(
        skill_dest_overrides=over), CATALOG)
    assert findings == [
        "carriage: override for alpha_skill declares no consumer"]
    assert _lc.check_carriage(paths, carriage(
        skill_dest_overrides=over,
        override_consumers={"alpha_skill": "the qa area"}),
        CATALOG) == []


def test_gate_delta_accounts_a_repo_own_gate():
    assert _lc.check_carriage(
        set(BASE), carriage(gate_delta="repo-own gate runner"),
        CATALOG) == []


def test_instance_area_views_escape_the_sweep():
    paths = BASE | {"docs/instances/alpha_skill.json",
                    "docs/instances/autonomous_improvement_loop"
                    ".extensions.md"}
    contents = {"docs/instances/alpha_skill.json": "[]"}
    assert _lc.check_carriage(paths, carriage(
        instance_root="docs/instances",
        instance_extensions=["alpha_skill"]), CATALOG, contents) == []


def test_instance_spec_form_decides():
    paths = BASE | {"docs/instances/regression_cases.json",
                    "docs/instances/beta_skill.json"}
    contents = {"docs/instances/regression_cases.json": "{}",
                "docs/instances/beta_skill.json": "[]"}
    findings = _lc.check_carriage(paths, carriage(
        instance_root="docs/instances", instance_extensions=[]),
        CATALOG, contents)
    assert findings == [
        "instance-form: undeclared spec stands: "
        "docs/instances/beta_skill.json"]


def test_tasks_place_form():
    paths = BASE | {"tasks/manager/TASK.md"}
    assert _lc.check_carriage(paths, carriage(tasks=True),
                              CATALOG) == []
    findings = _lc.check_carriage(BASE | {"tasks/manager/notes.md"},
                                  carriage(tasks=True), CATALOG)
    assert findings == ["task-form: tasks/manager lacks TASK.md"]
    assert _lc.check_carriage(set(BASE), carriage(tasks=True),
                              CATALOG) == ["task-form: tasks/ absent"]
    stray = _lc.check_carriage(BASE | {"docs/TASK.md"},
                               carriage(), CATALOG)
    assert stray == ["unaccounted-representation: docs/TASK.md"]
    nested = _lc.check_carriage(
        BASE | {"tasks/manager/deep/TASK.md"},
        carriage(tasks=True), CATALOG)
    assert "task-form: tasks/manager/deep/TASK.md is not at a " \
        "task folder's own level" in nested
    inside = BASE | {"skills/review/alpha_skill/TASK.md"}
    assert _lc.check_carriage(inside, carriage(), CATALOG) == []


def test_personas_place_only_when_declared():
    assert _lc.check_carriage(set(BASE), carriage(), CATALOG) == []
    findings = _lc.check_carriage(set(BASE), carriage(personas=True),
                                  CATALOG)
    assert findings == ["personas-file: docs/personas.md missing"]
    paths = set(BASE) | {"docs/personas.md"}
    assert _lc.check_carriage(paths, carriage(personas=True),
                              CATALOG) == []


def test_loop_flow_place_only_when_declared():
    assert _lc.check_carriage(set(BASE), carriage(), CATALOG) == []
    findings = _lc.check_carriage(set(BASE), carriage(loop_flow=True),
                                  CATALOG)
    assert findings == ["loop-flow-file: docs/loop-flow.md missing"]
    paths = set(BASE) | {"docs/loop-flow.md"}
    assert _lc.check_carriage(paths, carriage(loop_flow=True),
                              CATALOG) == []


def test_missing_root_and_doc():
    findings = _lc.check_carriage(set(), carriage(
        files=[{"source": "docs/x.md"}]), CATALOG)
    assert "root-file: AGENTS.md missing at repo root" in findings
    assert "doc-missing: docs/x.md" in findings
