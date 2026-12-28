#!/usr/bin/env python3
"""Layer balance: read a repo's layer-balance input and warn where
review-layer weight crosses the supervision budget; a warnings leg
only, it never fails a gate and always exits 0. Verbs and flags
stand in the --help text."""
from __future__ import annotations

import argparse
import json
from datetime import datetime
from pathlib import Path

STARTER = Path(__file__).resolve().parents[1]

WAKE_SHARE_CAP = 0.20
WAKE_SHARE_TARGET = 0.15
MIN_PRODUCERS_OVER = 4
MAX_SEQUENTIAL_LAYERS = 4
# Priced by the challenge record (CG-1): one quarter of the
# window. A document may override it with cadence_gap_fraction.
CADENCE_GAP_FRACTION = 0.25
SKILL_SHARE_CAP = 0.50

LAYERS = ("generation", "review")


def _num(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def _rows(doc: dict, key: str) -> list[dict]:
    rows = doc.get(key, [])
    if not isinstance(rows, list) or not all(
            isinstance(r, dict) for r in rows):
        raise ValueError(f"{key} must be a list of row objects")
    for row in rows:
        if not isinstance(row.get("name"), str) \
                or row.get("layer") not in LAYERS:
            raise ValueError(
                f"{key} row needs a name and a layer in {LAYERS}: {row}")
        if "producers_over" in row and not _num(row["producers_over"]):
            raise ValueError(f"{key} row producers_over not a number: {row}")
    return rows


def check_balance(doc: dict) -> tuple[list[str], list[str]]:
    if not isinstance(doc, dict):
        raise ValueError("input must be a JSON object")
    warnings: list[str] = []
    notes: list[str] = []
    schedules = _rows(doc, "schedules")
    roles = _rows(doc, "roles")
    if not schedules and not roles:
        raise ValueError(
            "empty input: no schedules or roles declared; "
            "non-measurement does not read as compliance")
    for row in schedules:
        if not _num(row.get("wakes_per_hour")):
            raise ValueError(
                f"schedule row needs a numeric wakes_per_hour: {row}")
    review_schedules = [r for r in schedules if r["layer"] == "review"]
    total_wakes = sum(r["wakes_per_hour"] for r in schedules)
    review_wakes = sum(r["wakes_per_hour"] for r in review_schedules)
    if total_wakes > 0:
        share = review_wakes / total_wakes
        names = ", ".join(r["name"] for r in review_schedules)
        detail = (f"review wakes {review_wakes:g} of {total_wakes:g} "
                  f"per hour ({share:.0%}): {names}")
        if share > WAKE_SHARE_CAP:
            warnings.append(
                f"wake-share: {detail} over the "
                f"{WAKE_SHARE_CAP:.0%} cap")
        elif share > WAKE_SHARE_TARGET:
            notes.append(
                f"wake-share: {detail} over the "
                f"{WAKE_SHARE_TARGET:.0%} target band")
    review_roles = [r for r in roles if r["layer"] == "review"]
    generation_roles = [r for r in roles if r["layer"] == "generation"]
    if len(review_roles) > len(generation_roles):
        names = ", ".join(r["name"] for r in review_roles)
        warnings.append(
            f"role-share: {len(review_roles)} standing review roles "
            f"over {len(generation_roles)} generation roles: {names}")
    for kind, rows in (("schedule", schedules), ("role", roles)):
        for row in rows:
            if row["layer"] != "review":
                continue
            if "producers_over" not in row:
                warnings.append(
                    f"span: review {kind} {row['name']} declares no "
                    "producers_over; its span stands undeclared")
            elif row["producers_over"] < MIN_PRODUCERS_OVER:
                warnings.append(
                    f"span: review {kind} {row['name']} stands over "
                    f"{row['producers_over']:g} producers, fewer than "
                    f"{MIN_PRODUCERS_OVER}")
            elif row["producers_over"] > 12:
                warnings.append(
                    f"span: review {kind} {row['name']} stands over "
                    f"{row['producers_over']:g} producers, over 12: "
                    "a presumptive queue")
    review_path = doc.get("review_path")
    if not isinstance(review_path, dict) \
            or not _num(review_path.get("sequential_layers")) \
            or not isinstance(review_path.get("zero_reviewer_lane"), bool) \
            or not isinstance(review_path.get("exception_lane"), bool):
        raise ValueError(
            "review_path needs sequential_layers, zero_reviewer_lane, "
            "exception_lane")
    if review_path["sequential_layers"] >= MAX_SEQUENTIAL_LAYERS:
        warnings.append(
            f"review-path: {review_path['sequential_layers']:g} "
            f"sequential review layers, at or over "
            f"{MAX_SEQUENTIAL_LAYERS}")
    if not review_path["zero_reviewer_lane"]:
        warnings.append(
            "review-path: no zero-reviewer lane stands")
    if not review_path["exception_lane"]:
        warnings.append(
            "review-path: no exception lane stands")
    gap_fraction = doc.get("cadence_gap_fraction", CADENCE_GAP_FRACTION)
    if not _num(gap_fraction) or not 0 < gap_fraction <= 1:
        raise ValueError(
            "cadence_gap_fraction must be a number in (0, 1]")
    skills = doc.get("skills", [])
    if not isinstance(skills, list) or not all(
            isinstance(s, dict) for s in skills):
        raise ValueError("skills must be a list of row objects")
    for skill in skills:
        if not isinstance(skill.get("name"), str) \
                or not isinstance(skill.get("group"), str):
            raise ValueError(
                f"skill row needs a name and a group: {skill}")
    if skills:
        review_skills = [s for s in skills if s["group"] == "review"]
        share = len(review_skills) / len(skills)
        if share > SKILL_SHARE_CAP:
            warnings.append(
                f"skill-share: review group holds {len(review_skills)} "
                f"of {len(skills)} skills ({share:.0%}), over half "
                "the tree")
    runs = doc.get("runs", [])
    if not isinstance(runs, list) or not all(
            isinstance(r, dict) for r in runs):
        raise ValueError("runs must be a list of row objects")
    short_runs: list[str] = []
    for run in runs:
        if not isinstance(run.get("name"), str) \
                or not _num(run.get("cadence_minutes")):
            raise ValueError(
                f"run row needs a name and numeric cadence_minutes: {run}")
        try:
            started = datetime.fromisoformat(run["started"])
            ended = datetime.fromisoformat(run["ended"])
        except (KeyError, TypeError, ValueError):
            raise ValueError(
                f"run row needs ISO started and ended: {run}") from None
        minutes = (ended - started).total_seconds() / 60
        if minutes < gap_fraction * run["cadence_minutes"]:
            short_runs.append(
                f"run {run['name']} ran {minutes:g} of "
                f"{run['cadence_minutes']:g} cadence minutes")
    if runs:
        notes.append(
            f"cadence-gap: fraction in force {gap_fraction:g}")
    if len(short_runs) == 1:
        notes.append(
            f"cadence-gap: {short_runs[0]}; a datum, cause "
            "undetermined")
    elif len(short_runs) > 1:
        warnings.append(
            "cadence-gap: a pattern of short runs stands: "
            + "; ".join(short_runs) + "; cause undetermined")
    return warnings, notes


def report(name: str, warnings: list[str], notes: list[str]) -> int:
    if not warnings and not notes:
        print(f"{name}: clean")
        return 0
    print(f"{name}: {len(warnings)} warning(s), {len(notes)} note(s)")
    for warning in warnings:
        print(f"  warning: {warning}")
    for note in notes:
        print(f"  note: {note}")
    return 0


def derive_skills(reg: dict, entry: dict) -> list[dict]:
    catalog = reg.get("skill_catalog", {})
    rows = []
    for name in entry.get("skills", []):
        files = catalog.get(name)
        if not isinstance(files, list) or not files \
                or not isinstance(files[0], str):
            continue
        parts = files[0].split("/")
        if len(parts) >= 3:
            rows.append({"name": name, "group": parts[1]})
    return rows


def run(name: str, input_path: Path,
        skills_override: list[dict] | None = None) -> int:
    if not input_path.is_file():
        print(f"{name}: refused: no layer-balance input at {input_path}")
        return 0
    try:
        doc = json.loads(input_path.read_text())
        if skills_override is not None and isinstance(doc, dict):
            doc["skills"] = skills_override
        warnings, notes = check_balance(doc)
    except (json.JSONDecodeError, ValueError) as exc:
        print(f"{name}: refused: malformed input: {exc}")
        return 0
    return report(name, warnings, notes)


def main() -> int:
    ap = argparse.ArgumentParser(
        description="Layer-balance lint: warn where review-layer "
                    "weight crosses the supervision budget. Always "
                    "exits 0; it is a warnings leg, never a gate.")
    ap.add_argument("--registry", default=str(
        STARTER / "var" / "config" / "spec-sync.json"))
    ap.add_argument("--target")
    ap.add_argument("--repo")
    ap.add_argument("--input")
    args = ap.parse_args()
    if args.target:
        reg = json.loads(Path(args.registry).read_text())
        chosen = [t for t in reg["targets"] if t["name"] == args.target]
        if not chosen:
            print(f"refused: no target named {args.target}")
            return 0
        repo = Path(chosen[0]["repo"])
        return run(args.target,
                   repo / "var" / "config" / "layer-balance.json",
                   skills_override=derive_skills(reg, chosen[0]))
    if args.repo and args.input:
        return run(args.repo, Path(args.input))
    ap.error("one of --target or --repo with --input is required")


if __name__ == "__main__":
    raise SystemExit(main())
