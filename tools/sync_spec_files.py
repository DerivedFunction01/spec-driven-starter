#!/usr/bin/env python3
"""Sync spec-form files from this repo (canonical) to repos carrying
copies, per var/config/spec-sync.json; --target scopes a run; a
dirty, differing synced file is refused under --apply. The graph
verbs answer dependency queries; --deregister removes a carriage."""

from __future__ import annotations

import ast
import contextlib
import io
import json
import posixpath
import re
import shutil
import subprocess
import sys
from pathlib import Path

from sync_graph import graph_main

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_REGISTRY = REPO_ROOT / "var" / "config" / "spec-sync.json"


def load_registry(path: Path) -> dict:
    if not path.is_file():
        print(f"registry not found: {path}")
        print("copy tools/spec-sync.example.json there and "
              "fill in this machine's repos")
        raise SystemExit(2)
    return json.loads(path.read_text(encoding="utf-8"))


def skill_group(catalog_entry: list) -> str | None:
    """Canonical group segment of a catalogued skill, read
    from its SKILL.md path (skills/<group>/<name>/SKILL.md);
    None for a standalone skill (skills/<name>/SKILL.md)."""
    skill_md = next(
        (s for s in catalog_entry if s.endswith("/SKILL.md")),
        None)
    if skill_md is None:
        return None
    parts = skill_md[: -len("/SKILL.md")].split("/")
    if len(parts) == 3 and parts[0] == "skills":
        return parts[1]
    return None


def skill_dest_dir(name: str, catalog_entry: list, root: str,
                   overrides: dict) -> str | None:
    """Dest directory of a skill on a target: the override
    verbatim when one stands, else root plus group segment
    or name; None when neither applies."""
    if name in overrides:
        return overrides[name]
    if not root:
        return None
    group = skill_group(catalog_entry)
    if group:
        return f"{root}/{group}/{name}"
    return f"{root}/{name}"


def expand_targets(registry: dict):
    """Effective per-target file lists: explicit files plus
    each selected skill's catalog files, destined under
    the target's skill root or per-skill override."""
    catalog = registry.get("skill_catalog", {})
    gate_catalog = registry.get("gate_catalog", [])
    targets = []
    problems = []
    for target in registry["targets"]:
        files = [dict(entry) for entry in target.get("files", [])]
        seen = {(e["source"], e["dest"]) for e in files}
        root = target.get("skill_root", "")
        overrides = target.get("skill_dest_overrides", {})
        for name in target.get("skills", []):
            if name not in catalog:
                problems.append(
                    f"unknown-skill {target['name']}:{name}")
                continue
            dest_dir = skill_dest_dir(
                name, catalog[name], root, overrides)
            if dest_dir is None:
                problems.append(
                    f"missing-skill-root {target['name']}:{name}")
                continue
            skill_md = next(
                (s for s in catalog[name]
                 if s.endswith("/SKILL.md")), None)
            prefix = (skill_md[: -len("SKILL.md")] if skill_md
                      else f"skills/{name}/")
            for source in catalog[name]:
                if not source.startswith(prefix):
                    problems.append(
                        f"catalog-path {target['name']}:{source}")
                    continue
                dest = f"{dest_dir}/{source[len(prefix):]}"
                if (source, dest) in seen:
                    problems.append(
                        f"duplicate-entry {target['name']}:{dest}")
                    continue
                seen.add((source, dest))
                files.append({"source": source, "dest": dest})
        if target.get("gate"):
            # The gate family lands at its canonical paths; target-local
            # data never propagates by registry edit. A gate_exclude entry
            # stands only under a gate_delta naming its repo-own replacement.
            exclude = set(target.get("gate_exclude", []))
            if exclude and not target.get("gate_delta"):
                problems.append(
                    f"gate-exclude-without-delta {target['name']}")
            for source in exclude:
                if source not in gate_catalog:
                    problems.append(
                        f"gate-exclude-unknown {target['name']}:{source}")
            for source in gate_catalog:
                if source in exclude:
                    continue
                if not source.startswith("tools/gate/"):
                    problems.append(
                        f"gate-catalog-path {target['name']}:{source}")
                    continue
                if source.startswith("tools/gate/data/"):
                    problems.append(
                        f"gate-catalog-data {target['name']}:{source}")
                    continue
                if (source, source) in seen:
                    problems.append(
                        f"duplicate-entry {target['name']}:{source}")
                    continue
                seen.add((source, source))
                files.append({"source": source, "dest": source})
        for decl in target.get("content_substitutions", []):
            matched = False
            for entry in files:
                if entry["dest"] == decl["file"]:
                    entry["substitutions"] = decl["replacements"]
                    matched = True
            if not matched:
                problems.append(
                    f"substitution-unmatched "
                    f"{target['name']}:{decl['file']}")
        targets.append({**target, "files": files})
    return targets, problems


def apply_substitutions(data: bytes, entry: dict) -> bytes:
    """The bytes a target's copy of a file is expected to
    carry: canonical bytes with the entry's declared
    substitutions (literal pairs) applied in order."""
    for pair in entry.get("substitutions", []):
        data = data.replace(pair[0].encode(), pair[1].encode())
    return data


def pairs(registry: dict):
    canonical = Path(registry["canonical_root"])
    targets, _ = expand_targets(registry)
    for target in targets:
        repo = Path(target["repo"])
        for entry in target["files"]:
            yield (target["name"], canonical / entry["source"],
                   repo / entry["dest"], entry["dest"], entry)


def canonical_modules(canonical: Path) -> dict[str, str]:
    modules = {}
    for path in canonical.rglob("*.py"):
        rel = path.relative_to(canonical)
        if rel.parts[0] in ("var", ".venv"):
            continue
        dotted = ".".join(rel.with_suffix("").parts)
        if dotted.endswith(".__init__"):
            dotted = dotted[: -len(".__init__")]
        modules[dotted] = rel.as_posix()
    return modules


def imported_modules(source: Path, package: str) -> set[str]:
    try:
        tree = ast.parse(source.read_text(encoding="utf-8"))
    except (OSError, SyntaxError):
        return set()
    found = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            found.update(alias.name for alias in node.names)
        elif isinstance(node, ast.ImportFrom):
            if node.level:
                parts = package.split(".") if package else []
                keep = len(parts) - (node.level - 1)
                base = parts[:keep] if keep > 0 else []
                if node.module:
                    base += node.module.split(".")
            elif node.module:
                base = node.module.split(".")
            else:
                continue
            if base:
                found.add(".".join(base))
                found.update(
                    ".".join(base + [alias.name])
                    for alias in node.names)
    return found


MJS_IMPORT_RE = re.compile(
    r"import\s+(?:(?P<names>\{[^}]*\})[^\"']*?)?from\s*"
    r"[\"'](?P<spec>\.[^\"']+)[\"']"
    r"|import\s*[\"'](?P<side>\.[^\"']+)[\"']"
    r"|export\s+(?:\{[^}]*\}|\*)\s+from\s*"
    r"[\"'](?P<reexport>\.[^\"']+)[\"']")
MJS_EXPORT_RE = re.compile(
    r"export\s+(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)"
    r"|export\s*\{([^}]*)\}")


def _literal_spans(text: str) -> list[tuple[int, int]]:
    """Spans of string literals, template literals, and comments.

    Matches starting inside a span are text, not code.
    """
    spans: list[tuple[int, int]] = []
    i, n = 0, len(text)
    while i < n:
        ch = text[i]
        if ch in "'\"`":
            start, quote = i, ch
            i += 1
            depth: list[int] = []
            while i < n:
                c = text[i]
                if c == "\\":
                    i += 2
                    continue
                if quote == "`" and c == "$" and text[i + 1 : i + 2] == "{":
                    depth.append(1)
                    i += 2
                    continue
                if depth and c == "{":
                    depth[-1] += 1
                elif depth and c == "}":
                    depth[-1] -= 1
                    if depth[-1] == 0:
                        depth.pop()
                elif not depth and c == quote:
                    i += 1
                    break
                i += 1
            spans.append((start, i))
        elif ch == "/" and text[i + 1 : i + 2] == "/":
            end = text.find("\n", i)
            end = n if end == -1 else end
            spans.append((i, end))
            i = end
        elif ch == "/" and text[i + 1 : i + 2] == "*":
            end = text.find("*/", i + 2)
            end = n if end == -1 else end + 2
            spans.append((i, end))
            i = end
        else:
            i += 1
    return spans


def mjs_imports(source: Path) -> list[tuple[str, list[str]]]:
    """Relative imports of an .mjs source: (specifier, names)."""
    try:
        text = source.read_text(encoding="utf-8")
    except OSError:
        return []
    spans = _literal_spans(text)

    def in_literal(pos: int) -> bool:
        return any(start <= pos < end for start, end in spans)

    found = []
    for match in MJS_IMPORT_RE.finditer(text):
        if in_literal(match.start()):
            continue
        spec = (match.group("spec") or match.group("side")
                or match.group("reexport"))
        names = []
        if match.group("names"):
            for part in match.group("names").strip("{}").split(","):
                part = part.strip()
                if part:
                    names.append(part.split(" as ")[0].strip())
        found.append((spec, names))
    return found


def mjs_exports(source: Path) -> set[str] | None:
    """Exported names of an .mjs source, or None when the source
    declares no exports the check can read."""
    try:
        text = source.read_text(encoding="utf-8")
    except OSError:
        return None
    found = set()
    for match in MJS_EXPORT_RE.finditer(text):
        if match.group(1):
            found.add(match.group(1))
        elif match.group(2):
            for part in match.group(2).split(","):
                part = part.strip()
                if part:
                    found.add(part.split(" as ")[-1].strip())
    return found or None


def import_gaps(registry: dict) -> list[str]:
    canonical = Path(registry["canonical_root"])
    modules = canonical_modules(canonical)
    gaps = []
    catalog = registry.get("skill_catalog", {})
    skill_dests: dict[str, list[tuple[str, str]]] = {}
    for raw in registry.get("targets", []):
        root = raw.get("skill_root", "")
        overrides = raw.get("skill_dest_overrides", {})
        entries = []
        for name in raw.get("skills", []):
            if name not in catalog:
                continue
            dest_dir = skill_dest_dir(
                name, catalog[name], root, overrides)
            if not dest_dir:
                continue
            skill_md = next(
                (s for s in catalog[name]
                 if s.endswith("/SKILL.md")), None)
            prefix = (skill_md[: -len("SKILL.md")] if skill_md
                      else f"skills/{name}/")
            entries.append((prefix, dest_dir))
        skill_dests[raw["name"]] = entries
    targets, _ = expand_targets(registry)
    for target in targets:
        repo = Path(target["repo"])
        synced = {entry["source"] for entry in target["files"]}
        dests = {entry["source"]: entry["dest"]
                 for entry in target["files"]}
        for entry in target["files"]:
            source_rel = entry["source"]
            if not source_rel.endswith(".py"):
                continue
            source = canonical / source_rel
            if not source.is_file():
                continue
            package = ".".join(
                Path(source_rel).parent.parts)
            for name in sorted(imported_modules(source, package)):
                parts = name.split(".")
                needed = None
                for cut in range(len(parts), 0, -1):
                    candidate = ".".join(parts[:cut])
                    if candidate in modules:
                        needed = modules[candidate]
                        break
                if needed is None or needed in synced:
                    continue
                dest_rel = dests.get(needed)
                if dest_rel is None:
                    for prefix, dest_dir in skill_dests.get(
                            target["name"], []):
                        if needed.startswith(prefix):
                            dest_rel = (f"{dest_dir}/"
                                        f"{needed[len(prefix):]}")
                            break
                dest = repo / (dest_rel
                               if dest_rel is not None else needed)
                if dest.is_file():
                    continue
                gaps.append(
                    f"missing-import {target['name']}:{source_rel} "
                    f"imports {name} ({needed}) — not synced to or "
                    f"carried by the target")
        for entry in target["files"]:
            source_rel = entry["source"]
            if not source_rel.endswith(".mjs"):
                continue
            source = canonical / source_rel
            if not source.is_file():
                continue
            for spec, names in mjs_imports(source):
                needed = posixpath.normpath(posixpath.join(
                    posixpath.dirname(source_rel), spec))
                if needed in synced:
                    exports = mjs_exports(canonical / needed)
                    if exports is not None:
                        for name in names:
                            if name not in exports:
                                gaps.append(
                                    f"missing-import "
                                    f"{target['name']}:{source_rel} "
                                    f"imports {name} from {spec} "
                                    f"— {needed} does not export it")
                    continue
                dest_rel = dests.get(needed, needed)
                if (repo / dest_rel).is_file():
                    continue
                gaps.append(
                    f"missing-import {target['name']}:{source_rel} "
                    f"imports {spec} ({needed}) — not synced to or "
                    f"carried by the target")
        gaps.extend(local_import_gaps(target, repo, canonical))
    return gaps


def unregistered_carriage(registry: dict) -> list[str]:
    """Standing guard: a catalogued skill's copy standing at a
    plausible carriage dest that is not the target's computed
    dest for it reads as one problem line per standing copy."""
    catalog = registry.get("skill_catalog", {})
    found = []
    for raw in registry.get("targets", []):
        root = raw.get("skill_root", "")
        if not root:
            continue
        repo = Path(raw["repo"])
        overrides = raw.get("skill_dest_overrides", {})
        registered = set(raw.get("skills", []))
        for name in sorted(catalog):
            probes = {f"{root}/{name}"}
            group = skill_group(catalog[name])
            if group:
                probes.add(f"{root}/{group}/{name}")
            if name in registered:
                probes.discard(skill_dest_dir(
                    name, catalog[name], root, overrides))
            for probe in sorted(probes):
                if (repo / probe).is_dir():
                    found.append(
                        f"unregistered-carriage "
                        f"{raw['name']}:{probe}")
    return found


def local_mjs_importers(target: dict, repo: Path):
    """Relative imports by non-synced .mjs files standing under
    a subtree that carries synced .mjs dests, landing on a
    synced dest: (local_rel, spec, names, source_rel)."""
    dest_to_source = {e["dest"]: e["source"]
                      for e in target["files"]}
    synced_dests = {d for d, s in dest_to_source.items()
                    if s.endswith(".mjs")}
    if not synced_dests:
        return []
    roots = sorted({posixpath.dirname(d) for d in synced_dests})
    skip = {".git", "node_modules", "var", ".venv"}
    local_files = set()
    for root in roots:
        base = repo / root
        if not base.is_dir():
            continue
        for path in base.rglob("*.mjs"):
            if skip & set(path.relative_to(repo).parts):
                continue
            rel = path.relative_to(repo).as_posix()
            if rel not in synced_dests:
                local_files.add(rel)
    found = []
    for rel in sorted(local_files):
        for spec, names in mjs_imports(repo / rel):
            landed = posixpath.normpath(posixpath.join(
                posixpath.dirname(rel), spec))
            source_rel = dest_to_source.get(landed)
            if source_rel is not None:
                found.append((rel, spec, names, source_rel))
    return found


def local_import_gaps(target: dict, repo: Path,
                      canonical: Path) -> list[str]:
    """Reverse pass: a non-synced .mjs file standing under a
    subtree that carries synced .mjs dests, importing a name a
    synced module's canonical source does not export."""
    gaps = []
    for rel, spec, names, source_rel in local_mjs_importers(
            target, repo):
        if not names:
            continue
        exports = mjs_exports(canonical / source_rel)
        if exports is None:
            continue
        for name in names:
            if name not in exports:
                gaps.append(
                    f"missing-import {target['name']}:{rel} "
                    f"imports {name} from {spec} "
                    f"— {source_rel} does not export it")
    return gaps



def marker_pair(marker: str) -> tuple[bytes, bytes]:
    begin = f"<!-- spec-sync:{marker} -->".encode("utf-8")
    end = f"<!-- /spec-sync:{marker} -->".encode("utf-8")
    return begin, end


def fragment_result(dest_bytes: bytes, fragment_bytes: bytes,
                    marker: str) -> tuple[str, bytes | None]:
    if not marker:
        return "missing-markers", None
    begin, end = marker_pair(marker)
    start = dest_bytes.find(begin)
    if start == -1:
        return "missing-markers", None
    block_start = start + len(begin)
    stop = dest_bytes.find(end, block_start)
    if stop == -1:
        return "missing-markers", None
    if dest_bytes[block_start:stop] == fragment_bytes:
        return "ok", None
    new_bytes = (dest_bytes[:block_start] + fragment_bytes
                 + dest_bytes[stop:])
    return "fragment-drift", new_bytes


def dirty_paths(repo: Path) -> set[str] | None:
    """Repo-relative paths with uncommitted changes, or None
    when the target is not a git working tree."""
    try:
        result = subprocess.run(
            ["git", "-C", str(repo), "status", "--porcelain"],
            capture_output=True, text=True, timeout=30, check=False)
    except (OSError, subprocess.SubprocessError):
        return None
    if result.returncode != 0:
        return None
    found = set()
    for line in result.stdout.splitlines():
        path = line[3:]
        if " -> " in path:
            path = path.split(" -> ", 1)[1]
        found.add(path.strip('"'))
    return found


def graph_helpers() -> dict:
    """The sync tool's readers, handed to the graph verbs."""
    return {
        "expand_targets": expand_targets,
        "canonical_modules": canonical_modules,
        "imported_modules": imported_modules,
        "mjs_imports": mjs_imports,
        "local_mjs_importers": local_mjs_importers,
    }


def impact_reading(registry: dict, spec: str) -> list[str]:
    """The --impact reading for a target:skill pair, computed
    by the graph verb itself and captured as output lines."""
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        graph_main(registry, ["--impact", spec], graph_helpers())
    return buf.getvalue().splitlines()


def deregister(registry: dict, registry_path: Path,
               argv: list[str]) -> int:
    """--deregister <target>:<skill>: check prints the carried
    set and impact; --apply removes the entry and deletes the
    dest, refusing on impact unless --force-with-impact."""
    spec = argv[argv.index("--deregister") + 1]
    tname, _, skill = spec.partition(":")
    target = next((t for t in registry.get("targets", [])
                   if t["name"] == tname), None)
    if target is None:
        print(f"unknown-target {tname}")
        return 1
    carried = skill in target.get("skills", [])
    catalog = registry.get("skill_catalog", {})
    dest_dir = None
    if skill in catalog:
        dest_dir = skill_dest_dir(
            skill, catalog[skill], target.get("skill_root", ""),
            target.get("skill_dest_overrides", {}))
    repo = Path(target["repo"])
    files = []
    if carried and dest_dir and (repo / dest_dir).is_dir():
        files = sorted(
            p.relative_to(repo).as_posix()
            for p in (repo / dest_dir).rglob("*") if p.is_file())
    if "--apply" not in argv:
        print(f"deregister {tname}:{skill}")
        print(f"dest {dest_dir}" if dest_dir else "dest — none")
        for rel in files:
            print(f"carried {rel}")
        if carried:
            for line in impact_reading(registry, spec):
                print(line)
        else:
            print(f"impact {tname}:{skill} — none")
        return 0
    if not carried:
        print(f"not-carried {tname}:{skill}")
        return 1
    if skill not in catalog or dest_dir is None:
        print(f"cannot-deregister {tname}:{skill}")
        return 1
    impact_lines = [line for line in impact_reading(registry, spec)
                    if not line.endswith("— none")]
    if impact_lines and "--force-with-impact" not in argv:
        for line in impact_lines:
            print(line)
        print(f"deregister-refused {tname}:{skill} — "
              f"impact is non-empty")
        return 1
    if impact_lines:
        print("impact: " + "; ".join(impact_lines))
    target["skills"] = [s for s in target.get("skills", [])
                        if s != skill]
    registry_path.write_text(
        json.dumps(registry, indent=1) + "\n", encoding="utf-8")
    dest_path = repo / dest_dir
    removed = 0
    if dest_path.is_dir():
        removed = sum(1 for p in dest_path.rglob("*")
                      if p.is_file())
        shutil.rmtree(dest_path)
    print(f"deregistered {tname}:{skill}")
    print(f"registry-entry-removed {tname}:{skill}")
    print(f"dest-deleted {dest_dir} ({removed} files)")
    return 0


def main(argv: list[str]) -> int:
    apply_mode = "--apply" in argv
    registry_path = DEFAULT_REGISTRY
    if "--registry" in argv:
        registry_path = Path(argv[argv.index("--registry") + 1])
    registry = load_registry(registry_path)
    if "--deregister" in argv:
        return deregister(registry, registry_path, argv)
    if "--target" in argv:
        wanted = argv[argv.index("--target") + 1].split(",")
        known = {t["name"] for t in registry["targets"]}
        for name in wanted:
            if name not in known:
                print(f"unknown-target {name}")
                return 1
        registry = {**registry, "targets": [
            t for t in registry["targets"] if t["name"] in wanted]}
    if any(flag in argv for flag in
           ("--graph", "--needs", "--dependents", "--impact")):
        return graph_main(registry, argv, graph_helpers())
    _, problems = expand_targets(registry)
    targets, _ = expand_targets(registry)
    repo_by_name = {t["name"]: Path(t["repo"]) for t in targets}
    all_pairs = list(pairs(registry))
    refused: set[str] = set()
    # A target whose synced file carries uncommitted changes that
    # differ from the source is named in every mode and refused
    # whole under --apply, never overwriting work in progress.
    for tname, repo in repo_by_name.items():
        dirty = dirty_paths(repo)
        if dirty is None:
            continue
        for name, source, dest, dest_rel, entry in all_pairs:
            if name != tname or dest_rel not in dirty \
                    or not dest.is_file() or not source.is_file():
                continue
            if entry.get("kind") == "fragment":
                state, _ = fragment_result(
                    dest.read_bytes(), source.read_bytes(),
                    entry.get("marker", ""))
                at_risk = state not in ("ok", "missing-markers")
            else:
                at_risk = dest.read_bytes() != apply_substitutions(
                    source.read_bytes(), entry)
            if at_risk:
                problems.append(f"target-dirty {name}:{dest_rel}")
                refused.add(tname)
    ok_count = 0
    changed = 0
    for name, source, dest, dest_rel, entry in all_pairs:
        label = f"{name}:{dest_rel}"
        if not source.is_file():
            problems.append(f"missing-source {label}")
            continue
        if entry.get("kind") == "fragment":
            if not dest.is_file():
                problems.append(f"missing-dest {label}")
                continue
            state, new_bytes = fragment_result(
                dest.read_bytes(), source.read_bytes(),
                entry.get("marker", ""))
            if state == "ok":
                ok_count += 1
                continue
            if state == "missing-markers":
                problems.append(f"missing-markers {label}")
                continue
            if apply_mode and name in refused:
                continue
            if apply_mode:
                dest.write_bytes(new_bytes)
                changed += 1
                print(f"synced {label} (was {state})")
            else:
                problems.append(f"{state} {label}")
            continue
        if not dest.is_file():
            state = "missing-dest"
        elif apply_substitutions(source.read_bytes(), entry) \
                == dest.read_bytes():
            ok_count += 1
            continue
        else:
            state = "drift"
        if apply_mode and name in refused:
            continue
        if apply_mode:
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(apply_substitutions(
                source.read_bytes(), entry))
            changed += 1
            print(f"synced {label} (was {state})")
        else:
            problems.append(f"{state} {label}")
    if apply_mode:
        # Post-apply instance check: surface each instance-root
        # target's extension states; the copy above is untouched,
        # and states are never a refusal ground.
        try:
            import importlib.util
            spec = importlib.util.spec_from_file_location(
                "instance_check",
                Path(__file__).with_name("instance_check.py"))
            checker = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(checker)
            for raw in registry["targets"]:
                if not raw.get("instance_root"):
                    continue
                lines = checker.check_target(registry, raw["name"],
                                             write_views=False)
                if len(lines) > 1:
                    problems.extend(lines)
        except Exception as exc:  # surfaced, never silent
            problems.append(f"instance-check-failed: {exc}")
    problems.extend(import_gaps(registry))
    problems.extend(unregistered_carriage(registry))
    for problem in problems:
        print(problem)
    print(f"{ok_count} ok, {changed} synced, "
          f"{len(problems)} problem(s)")
    if apply_mode and changed:
        # The sync commit's provenance line names the spec
        # starter and the range only: this repo's name is a
        # banned literal in target repos' commit messages.
        print("commit the synced files with the provenance line: "
              "'Synced from the spec starter <range>: <summary>' "
              "(this repo's name never appears in a sync commit "
              "message)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
