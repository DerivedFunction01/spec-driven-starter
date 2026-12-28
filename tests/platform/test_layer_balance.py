"""Layer balance: budget verdicts over fabricated input documents."""
import importlib.util
from pathlib import Path

_spec = importlib.util.spec_from_file_location(
    "layer_balance",
    Path(__file__).parents[2] / "tools" / "layer_balance.py")
_lb = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_lb)


def doc(**over):
    base = {"schedules": [
                {"name": "dawn-build", "layer": "generation",
                 "wakes_per_hour": 8},
                {"name": "dusk-review", "layer": "review",
                 "wakes_per_hour": 1, "producers_over": 5}],
            "roles": [
                {"name": "builder", "layer": "generation"},
                {"name": "reviewer", "layer": "review",
                 "producers_over": 5}],
            "review_path": {"sequential_layers": 2,
                            "zero_reviewer_lane": True,
                            "exception_lane": True}}
    base.update(over)
    return base


def test_within_budget_clean():
    assert _lb.check_balance(doc()) == ([], [])


def test_over_budget_wakes_warns_and_names_rows():
    schedules = [
        {"name": "dawn-build", "layer": "generation", "wakes_per_hour": 6},
        {"name": "dusk-review", "layer": "review", "wakes_per_hour": 3, "producers_over": 5},
        {"name": "night-audit", "layer": "review", "wakes_per_hour": 1, "producers_over": 5}]
    warnings, notes = _lb.check_balance(doc(schedules=schedules))
    assert notes == []
    assert len(warnings) == 1
    assert warnings[0].startswith("wake-share:")
    assert "dusk-review" in warnings[0]
    assert "night-audit" in warnings[0]


def test_target_band_is_a_note_not_a_warning():
    schedules = [
        {"name": "dawn-build", "layer": "generation", "wakes_per_hour": 41},
        {"name": "dusk-review", "layer": "review", "wakes_per_hour": 9, "producers_over": 5}]
    warnings, notes = _lb.check_balance(doc(schedules=schedules))
    assert warnings == []
    assert len(notes) == 1
    assert notes[0].startswith("wake-share:")


def test_over_budget_roles_warns():
    roles = [{"name": "builder", "layer": "generation"},
             {"name": "reviewer", "layer": "review", "producers_over": 5},
             {"name": "auditor", "layer": "review", "producers_over": 5}]
    warnings, _ = _lb.check_balance(doc(roles=roles))
    assert len(warnings) == 1
    assert warnings[0].startswith("role-share:")
    assert "reviewer" in warnings[0]
    assert "auditor" in warnings[0]


def test_seat_over_three_producers_warns():
    roles = [{"name": "builder", "layer": "generation"},
             {"name": "reviewer", "layer": "review", "producers_over": 3}]
    warnings, _ = _lb.check_balance(doc(roles=roles))
    assert warnings == [
        "span: review role reviewer stands over 3 producers, "
        "fewer than 4"]
    schedules = [
        {"name": "dawn-build", "layer": "generation", "wakes_per_hour": 8},
        {"name": "dusk-review", "layer": "review", "wakes_per_hour": 1,
         "producers_over": 3}]
    warnings, _ = _lb.check_balance(doc(schedules=schedules))
    assert warnings == [
        "span: review schedule dusk-review stands over 3 producers, "
        "fewer than 4"]


def test_four_sequential_layers_warns():
    path = {"sequential_layers": 4, "zero_reviewer_lane": True,
            "exception_lane": True}
    warnings, _ = _lb.check_balance(doc(review_path=path))
    assert len(warnings) == 1
    assert warnings[0].startswith("review-path:")
    assert "4 sequential review layers" in warnings[0]


def test_missing_lanes_warn():
    path = {"sequential_layers": 1, "zero_reviewer_lane": False,
            "exception_lane": False}
    warnings, _ = _lb.check_balance(doc(review_path=path))
    assert warnings == ["review-path: no zero-reviewer lane stands",
                        "review-path: no exception lane stands"]


def test_cadence_gap_single_run_is_a_datum():
    runs = [{"name": "dawn-build-7", "started": "2026-01-01T06:00:00",
             "ended": "2026-01-01T06:06:00", "cadence_minutes": 30},
            {"name": "dawn-build-8", "started": "2026-01-01T07:00:00",
             "ended": "2026-01-01T07:28:00", "cadence_minutes": 30}]
    warnings, notes = _lb.check_balance(doc(runs=runs))
    assert warnings == []
    assert notes == [
        "cadence-gap: fraction in force 0.25",
        "cadence-gap: run dawn-build-7 ran 6 of 30 cadence minutes; "
        "a datum, cause undetermined"]


def test_cadence_gap_pattern_warns():
    runs = [{"name": "dawn-build-7", "started": "2026-01-01T06:00:00",
             "ended": "2026-01-01T06:06:00", "cadence_minutes": 30},
            {"name": "dawn-build-8", "started": "2026-01-01T07:00:00",
             "ended": "2026-01-01T07:05:00", "cadence_minutes": 30}]
    warnings, _ = _lb.check_balance(doc(runs=runs))
    assert warnings == [
        "cadence-gap: a pattern of short runs stands: run "
        "dawn-build-7 ran 6 of 30 cadence minutes; run dawn-build-8 "
        "ran 5 of 30 cadence minutes; cause undetermined"]


def test_cadence_gap_fraction_overridable():
    runs = [{"name": "dawn-build-7", "started": "2026-01-01T06:00:00",
             "ended": "2026-01-01T06:10:00", "cadence_minutes": 30}]
    warnings, notes = _lb.check_balance(doc(runs=runs))
    assert warnings == []
    assert notes == ["cadence-gap: fraction in force 0.25"]
    warnings, notes = _lb.check_balance(
        doc(runs=runs, cadence_gap_fraction=0.5))
    assert warnings == []
    assert notes == [
        "cadence-gap: fraction in force 0.5",
        "cadence-gap: run dawn-build-7 ran 10 of 30 cadence minutes; "
        "a datum, cause undetermined"]


def test_empty_input_refused():
    try:
        _lb.check_balance(doc(schedules=[], roles=[]))
    except ValueError as exc:
        assert "empty input" in str(exc)
    else:
        raise AssertionError("empty input accepted")


def test_span_undeclared_warns():
    roles = [{"name": "builder", "layer": "generation"},
             {"name": "builder-two", "layer": "generation"},
             {"name": "dawn-audit", "layer": "review"}]
    warnings, _ = _lb.check_balance(doc(roles=roles))
    assert warnings == [
        "span: review role dawn-audit declares no producers_over; "
        "its span stands undeclared"]


def test_span_over_twelve_warns():
    roles = [{"name": "builder", "layer": "generation"},
             {"name": "builder-two", "layer": "generation"},
             {"name": "dawn-audit", "layer": "review",
              "producers_over": 40}]
    warnings, _ = _lb.check_balance(doc(roles=roles))
    assert warnings == [
        "span: review role dawn-audit stands over 40 producers, "
        "over 12: a presumptive queue"]


def test_derive_skills_reads_the_catalog():
    reg = {"skill_catalog": {
        "alpha-audit": ["skills/review/alpha-audit/SKILL.md"],
        "epsilon-build": ["skills/coding/epsilon-build/SKILL.md"]}}
    entry = {"skills": ["alpha-audit", "epsilon-build", "ghost"]}
    assert _lb.derive_skills(reg, entry) == [
        {"name": "alpha-audit", "group": "review"},
        {"name": "epsilon-build", "group": "coding"}]


def test_review_over_half_the_skill_tree_warns():
    skills = [{"name": "alpha-audit", "group": "review"},
              {"name": "beta-audit", "group": "review"},
              {"name": "gamma-audit", "group": "review"},
              {"name": "delta-dig", "group": "research"},
              {"name": "epsilon-build", "group": "coding"}]
    warnings, _ = _lb.check_balance(doc(skills=skills))
    assert warnings == [
        "skill-share: review group holds 3 of 5 skills (60%), "
        "over half the tree"]


def test_balanced_skill_tree_clean():
    skills = [{"name": "alpha-audit", "group": "review"},
              {"name": "beta-audit", "group": "review"},
              {"name": "delta-dig", "group": "research"},
              {"name": "epsilon-build", "group": "coding"},
              {"name": "zeta-draft", "group": "design"},
              {"name": "eta-guide", "group": "handover"}]
    assert _lb.check_balance(doc(skills=skills)) == ([], [])


def test_malformed_input_refused():
    bad_docs = [{"schedules": [{"name": "x", "layer": "sideways",
                                "wakes_per_hour": 1}]},
                {"roles": [{"name": "x"}]},
                {"review_path": {"sequential_layers": 2}},
                ["not", "an", "object"]]
    for bad in bad_docs:
        try:
            _lb.check_balance(bad)
        except ValueError:
            continue
        raise AssertionError(f"accepted malformed input: {bad}")
