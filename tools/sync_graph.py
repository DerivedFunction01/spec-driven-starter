"""Dependency graph over the sync registry: construction
from the sync tool's readers (passed in as helpers) and
the query verbs --graph, --needs, --dependents, --impact."""
import json
import posixpath
import sys
from pathlib import Path


def build_graph(registry: dict, helpers: dict) -> dict:
    """The dependency graph over the registry: canonical files,
    skills, targets, and target-local .mjs importers as nodes;
    imports, membership, carriage, and local imports as edges."""
    canonical = Path(registry["canonical_root"])
    modules = helpers["canonical_modules"](canonical)
    catalog = registry.get("skill_catalog", {})
    nodes: dict[str, dict] = {}
    edges: set[tuple[str, str, str]] = set()

    def node(nid: str, kind: str) -> None:
        nodes.setdefault(nid, {"id": nid, "kind": kind})

    for name, files in catalog.items():
        node(f"skill:{name}", "skill")
        for rel in files:
            node(f"file:{rel}", "file")
            edges.add((f"file:{rel}", f"skill:{name}",
                       "member_of"))
    targets, _ = helpers["expand_targets"](registry)
    all_sources: set[str] = set()
    for files in catalog.values():
        all_sources.update(files)
    for target in targets:
        tnode = f"target:{target['name']}"
        node(tnode, "target")
        repo = Path(target["repo"])
        for name in target.get("skills", []):
            if name in catalog:
                edges.add((f"skill:{name}", tnode, "carried_by"))
        for entry in target["files"]:
            all_sources.add(entry["source"])
            node(f"file:{entry['source']}", "file")
            edges.add((f"file:{entry['source']}", tnode,
                       "carried_by"))
        for rel, _spec, _names, source_rel in \
                helpers["local_mjs_importers"](target, repo):
            lnode = f"local:{target['name']}:{rel}"
            node(lnode, "local_file")
            edges.add((lnode, f"file:{source_rel}",
                       "local_imports"))
    for source_rel in sorted(all_sources):
        source = canonical / source_rel
        if not source.is_file():
            continue
        if source_rel.endswith(".py"):
            package = ".".join(Path(source_rel).parent.parts)
            for name in helpers["imported_modules"](source, package):
                parts = name.split(".")
                for cut in range(len(parts), 0, -1):
                    needed = modules.get(".".join(parts[:cut]))
                    if needed is not None:
                        if needed != source_rel:
                            edges.add((f"file:{source_rel}",
                                       f"file:{needed}",
                                       "imports"))
                        break
        elif source_rel.endswith(".mjs"):
            for spec, _names in helpers["mjs_imports"](source):
                needed = posixpath.normpath(posixpath.join(
                    posixpath.dirname(source_rel), spec))
                if needed != source_rel:
                    node(f"file:{needed}", "file")
                    edges.add((f"file:{source_rel}",
                               f"file:{needed}", "imports"))
    return {
        "nodes": [nodes[k] for k in sorted(nodes)],
        "edges": [{"from": a, "to": b, "kind": k}
                  for a, b, k in sorted(edges)],
    }


def graph_adjacency(graph: dict, kinds: set[str],
                    reverse: bool = False):
    adj: dict[str, set[str]] = {}
    for edge in graph["edges"]:
        if edge["kind"] not in kinds:
            continue
        a, b = edge["from"], edge["to"]
        if reverse:
            a, b = b, a
        adj.setdefault(a, set()).add(b)
    return adj


def graph_reach(adj: dict, starts: set[str]) -> set[str]:
    seen = set(starts)
    queue = list(starts)
    while queue:
        cur = queue.pop()
        for nxt in adj.get(cur, ()):
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return seen


def graph_cycles(graph: dict) -> list[list[str]]:
    """Cycles in the imports subgraph, one per strongly
    connected component that contains a cycle."""
    adj = graph_adjacency(graph, {"imports"})
    index: dict[str, int] = {}
    low: dict[str, int] = {}
    on_stack: set[str] = set()
    stack: list[str] = []
    counter = [0]
    cycles = []

    def visit(v: str) -> None:
        index[v] = low[v] = counter[0]
        counter[0] += 1
        stack.append(v)
        on_stack.add(v)
        for w in adj.get(v, ()):
            if w not in index:
                visit(w)
                low[v] = min(low[v], low[w])
            elif w in on_stack:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            comp = []
            while True:
                w = stack.pop()
                on_stack.discard(w)
                comp.append(w)
                if w == v:
                    break
            if len(comp) > 1 or v in adj.get(v, ()):
                cycles.append(sorted(comp))

    sys.setrecursionlimit(10000)
    for v in sorted(adj):
        if v not in index:
            visit(v)
    return cycles


def graph_main(registry: dict, argv: list[str],
               helpers: dict) -> int:
    graph = build_graph(registry, helpers)
    catalog = registry.get("skill_catalog", {})
    if "--graph" in argv:
        idx = argv.index("--graph")
        out = None
        if idx + 1 < len(argv) and not argv[idx + 1].startswith(
                "--"):
            out = argv[idx + 1]
        text = json.dumps(graph, indent=1, sort_keys=True)
        if out:
            Path(out).write_text(text + "\n", encoding="utf-8")
            print(f"graph written to {out}: "
                  f"{len(graph['nodes'])} nodes, "
                  f"{len(graph['edges'])} edges")
        else:
            print(text)
        cycles = graph_cycles(graph)
        for comp in cycles:
            print("import-cycle " + " -> ".join(comp))
        return 1 if cycles else 0
    if "--needs" in argv:
        name = argv[argv.index("--needs") + 1]
        targets, _ = helpers["expand_targets"](registry)
        target = next((t for t in targets
                       if t["name"] == name), None)
        if target is None:
            print(f"unknown-target {name}")
            return 1
        carried = {e["source"] for e in target["files"]}
        member = {f for s in target.get("skills", [])
                  for f in catalog.get(s, [])}
        entries = {f for f in carried
                   if f.endswith("/SKILL.md")
                   or f not in member
                   or f == "tools/gate/check.mjs"}
        adj = graph_adjacency(graph, {"imports"}, reverse=True)
        reached = set(entries)
        for rel in sorted(carried - entries):
            preds = graph_reach(adj, {f"file:{rel}"})
            if any(p.startswith("file:") and p[5:] in carried
                   and p[5:] != rel for p in preds):
                reached.add(rel)
        for rel in sorted(carried & reached):
            print(f"needs {name}:{rel}")
        for rel in sorted(carried - reached):
            print(f"unreached {name}:{rel}")
        return 0
    if "--dependents" in argv:
        name = argv[argv.index("--dependents") + 1]
        if name in catalog:
            seeds = {f"file:{f}" for f in catalog[name]}
            adj = graph_adjacency(
                graph, {"imports", "local_imports"},
                reverse=True)
            deps = graph_reach(adj, seeds) - seeds
            for dep in sorted(deps):
                print(f"dependent {dep}")
            for edge in graph["edges"]:
                if edge["kind"] == "carried_by" and \
                        edge["from"] == f"skill:{name}":
                    print(f"dependent {edge['to']}")
            return 0
        start = f"file:{name}"
        if start not in {n["id"] for n in graph["nodes"]}:
            print(f"unknown-node {name}")
            return 1
        adj = graph_adjacency(
            graph, {"imports", "local_imports"}, reverse=True)
        for dep in sorted(graph_reach(adj, {start}) - {start}):
            print(f"dependent {dep}")
        return 0
    if "--impact" in argv:
        spec = argv[argv.index("--impact") + 1]
        tname, _, skill = spec.partition(":")
        targets, _ = helpers["expand_targets"](registry)
        target = next((t for t in targets
                       if t["name"] == tname), None)
        if target is None or skill not in catalog:
            print(f"unknown-impact {spec}")
            return 1
        repo = Path(target["repo"])
        departing = set(catalog[skill])
        remaining = {e["source"] for e in target["files"]} \
            - departing
        lines = []
        adj = graph_adjacency(graph, {"imports"})
        for rel in sorted(remaining):
            hit = graph_reach(adj, {f"file:{rel}"}) & \
                {f"file:{d}" for d in departing}
            for dep in sorted(hit):
                lines.append(
                    f"impact {tname}:{skill} — remaining "
                    f"{rel} reaches {dep[5:]}")
        for rel, _s, _n, source_rel in helpers["local_mjs_importers"](target, repo):
            if source_rel in departing:
                lines.append(
                    f"impact {tname}:{skill} — local {rel} "
                    f"imports {source_rel}")
        root = target.get("instance_root")
        if root and (repo / root / f"{skill}.json").is_file():
            lines.append(
                f"impact {tname}:{skill} — instance spec "
                f"{root}/{skill}.json extends it")
        for line in sorted(set(lines)):
            print(line)
        if not lines:
            print(f"impact {tname}:{skill} — none")
            return 0
        return 1
    return 0

