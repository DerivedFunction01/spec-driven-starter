"""Selection-rule proofs for the spec_governance_and_hygiene census rotation.
Fixtures are fictional fixed inventories written in the scan-state record form.
"""

import re

NEVER = "never"
NEVER_SCANNED = "never-scanned"


def parse_record(text):
    rows = []
    for line in text.splitlines():
        line = line.strip()
        if not line.startswith("|"):
            continue
        cells = [c.strip().strip("`") for c in line.strip("|").split("|")]
        if len(cells) != 3 or cells[0] in ("module_id",) or set(cells[1]) <= {"-", " "}:
            continue
        module_id, cycle, outcome = cells
        rows.append(
            {
                "module_id": module_id,
                "last_scanned_cycle": None if cycle == NEVER else int(cycle),
                "last_scan_outcome": outcome,
            }
        )
    return rows


def required_modules(rows, cycle, window):
    never = [r["module_id"] for r in rows if r["last_scanned_cycle"] is None]
    overdue = sorted(
        (
            r
            for r in rows
            if r["last_scanned_cycle"] is not None
            and cycle - r["last_scanned_cycle"] >= window
        ),
        key=lambda r: r["last_scanned_cycle"],
    )
    return never + [r["module_id"] for r in overdue]


def select_scan_set(rows, touched, cycle, window, capacity):
    required = required_modules(rows, cycle, window)
    ordered = list(required)
    for module_id in touched:
        if module_id not in ordered:
            ordered.append(module_id)
    selected = ordered[:capacity]
    debt = [m for m in required if m not in selected]
    return selected, debt


def apply_pass(rows, selected, cycle, outcome="clean"):
    for row in rows:
        if row["module_id"] in selected:
            row["last_scanned_cycle"] = cycle
            row["last_scan_outcome"] = outcome
    return rows


FIXTURE_RECORD = """
| module_id | last_scanned_cycle | last_scan_outcome |
| --- | --- | --- |
| `modules/alpha.md` | never | never-scanned |
| `modules/beta.md` | 1 | clean |
| `modules/gamma.md` | 2 | findings |
| `modules/delta.md` | never | never-scanned |
"""


def test_record_form_parses_with_never_state_intact():
    rows = parse_record(FIXTURE_RECORD)
    assert [r["module_id"] for r in rows] == [
        "modules/alpha.md",
        "modules/beta.md",
        "modules/gamma.md",
        "modules/delta.md",
    ]
    for row in rows:
        assert (row["last_scanned_cycle"] is None) == (
            row["last_scan_outcome"] == NEVER_SCANNED
        )


def test_never_scanned_selected_before_touched_batch():
    rows = parse_record(FIXTURE_RECORD)
    selected, debt = select_scan_set(
        rows, touched=["modules/gamma.md"], cycle=3, window=5, capacity=1
    )
    assert selected == ["modules/alpha.md"]
    assert debt == ["modules/delta.md"]


def test_oldest_scanned_selected_first():
    rows = parse_record(FIXTURE_RECORD)
    for row in rows:
        if row["module_id"] == "modules/alpha.md":
            row["last_scanned_cycle"], row["last_scan_outcome"] = 1, "clean"
        if row["module_id"] == "modules/delta.md":
            row["last_scanned_cycle"], row["last_scan_outcome"] = 4, "clean"
    selected, debt = select_scan_set(rows, touched=[], cycle=6, window=3, capacity=1)
    assert selected == ["modules/alpha.md"]
    assert debt == ["modules/beta.md", "modules/gamma.md"]


def test_touched_module_that_is_overdue_stays_required():
    rows = parse_record(FIXTURE_RECORD)
    selected, debt = select_scan_set(
        rows, touched=["modules/beta.md"], cycle=6, window=3, capacity=4
    )
    assert selected[:2] == ["modules/alpha.md", "modules/delta.md"]
    assert "modules/beta.md" in selected
    assert debt == []


def test_successive_passes_cover_every_module_inside_the_window():
    rows = [
        {"module_id": f"modules/m{i}.md", "last_scanned_cycle": None,
         "last_scan_outcome": NEVER_SCANNED}
        for i in range(6)
    ]
    window, capacity = 3, 2
    debts = []
    for cycle in range(1, 13):
        selected, debt = select_scan_set(rows, [], cycle, window, capacity)
        debts.append(len(debt))
        rows = apply_pass(rows, selected, cycle)
        if cycle >= 3:
            ages = [
                cycle - r["last_scanned_cycle"] for r in rows
            ]
            assert max(ages) <= window
    assert debts[0] == 4
    assert all(d == 0 for d in debts[2:])
    assert all(r["last_scanned_cycle"] is not None for r in rows)


def test_closing_act_write_preserves_one_row_per_module():
    rows = parse_record(FIXTURE_RECORD)
    before = len(rows)
    rows = apply_pass(rows, ["modules/alpha.md"], cycle=7, outcome="findings")
    assert len(rows) == before
    alpha = next(r for r in rows if r["module_id"] == "modules/alpha.md")
    assert alpha["last_scanned_cycle"] == 7
    assert alpha["last_scan_outcome"] == "findings"
    assert len({r["module_id"] for r in rows}) == before
