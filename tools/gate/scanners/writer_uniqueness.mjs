// Scanner: writer_uniqueness. One homed stage+rename
// writer; re-implemented protocols outside the home are
// findings. Full mechanism in tools/gate/scanners.md.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import { readTextStrict, relPosix, walkFilesPy } from "../population.mjs";
import {
  collectCalls,
  exprFacts,
  isSingleName,
  lambdaSpans,
  lexPython,
  logicalLines,
  parseBlocks,
  serializeExpr,
} from "../pyast.mjs";

const EXCLUDED_PATH = "backend/foundation/scanners/runtime/writer_uniqueness.py";
const EXCLUDED_PREFIX = "tests/scanners/runtime/test_scanner_writer_uniqueness";
const TEST_PREFIX = "tests/";

// The designated writer home, as in the Python form.
export const WRITER_HOME = "backend/foundation/writer.py";

// Declared seams, in the Python form's declaration data:
// {path, kind}. A declaration whose file carries no
// matching pattern any longer is itself a finding.

// A "skill:" path matches wherever a "skills" segment
// anchors its tail, flat or under one group segment:
// one declaration covers every layout the skill lands in.
export const EXCEPTIONS = [
  {
    path: "backend/infra/store.py",
    kind: "the store seam's staged write: the starter's only stage+rename implementation, sanctioned until the designated writer home exists",
  },
  {
    path: "connector/register_caller.py",
    kind: "standalone connector entry: writes its own caller-registration record; it runs outside the backend's import graph",
  },
  {
    path: "tools/apply_flavor.py",
    kind: "standalone flavor entry: writes its applied-flavor marker under var/ when it applies a flavor to a project",
  },
  {
    path: "skill:standalone_export/export.py",
    kind: "standalone skill CLI: writes the exported artifact to the path it is given; it runs outside the backend's import graph, in any carrier repo",
  },
];

const STATE_SEGMENTS = new Set(["var", "state"]);
const STATE_IDENTIFIERS = new Set([
  "STATE",
  "STATE_DIR",
  "STATE_FILE",
  "STORE_FILE",
  "LEDGER_FILE",
]);
const TEMP_MARKERS = [".tmp", "tmp-", ".staging-", "sched-tmp"];
const WRITE_MODE_CHARS = new Set(["w", "a", "x"]);
const WRITE_CALLS = ["write_text", "write_bytes"];
const RENAME_CALLS = ["replace", "rename"];

function withoutLambdaBodies(tokens) {
  const spans = lambdaSpans(tokens);
  if (spans.length === 0) return tokens;
  const drop = new Set();
  tokens.forEach((tok, idx) => {
    if (tok.t === "name" && tok.v === "lambda") {
      const span = spans.find(([s]) => s > idx);
      if (span) {
        for (let j = idx; j < span[1]; j += 1) drop.add(j);
      }
    }
  });
  return tokens.filter((_, idx) => !drop.has(idx));
}

function scopeAssignments(stmts, base) {
  const found = new Map(base);
  for (const stmt of stmts) {
    const toks = stmt.tokens;
    let depth = 0;
    let eqIdx = -1;
    let eqCount = 0;
    toks.forEach((tok, idx) => {
      if (tok.t !== "op") return;
      if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
      else if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
      else if (tok.v === "=" && depth === 0) {
        eqCount += 1;
        if (eqIdx < 0) eqIdx = idx;
      }
    });
    if (eqCount !== 1 || toks[0].t !== "name") continue;
    if (eqIdx === 1) {
      // Assign with a single Name target.
      found.set(toks[0].v, toks.slice(2));
    } else if (eqIdx > 2 && toks[1].t === "op" && toks[1].v === ":") {
      // AnnAssign with a value.
      found.set(toks[0].v, toks.slice(eqIdx + 1));
    }
  }
  return found;
}

function isStateShaped(tokens, assignments, depth = 0) {
  const { strings, idents } = exprFacts(tokens);
  for (const text of strings) {
    const segments = text.replace(/\\/g, "/").split("/");
    if (segments.some((seg) => STATE_SEGMENTS.has(seg))) return true;
    if (text.endsWith(".jsonl")) return true;
  }
  for (const ident of idents) {
    if (STATE_IDENTIFIERS.has(ident) || ident.startsWith("STATE_")) return true;
  }
  if (depth === 0) {
    const name = isSingleName(tokens);
    if (name !== null && assignments.has(name)) {
      return isStateShaped(assignments.get(name), assignments, 1);
    }
  }
  return false;
}

function isTempShaped(tokens, assignments) {
  const { strings } = exprFacts(tokens);
  if (strings.some((text) => TEMP_MARKERS.some((m) => text.includes(m)))) return true;
  const name = isSingleName(tokens);
  if (name !== null && assignments.has(name)) {
    const value = assignments.get(name);
    if (
      collectCalls(value).some((c) => ["mkstemp", "NamedTemporaryFile", "mktemp"].includes(c.name))
    ) {
      return true;
    }
    const inner = exprFacts(value);
    if (inner.strings.some((text) => TEMP_MARKERS.some((m) => text.includes(m)))) {
      return true;
    }
  }
  return false;
}

function modeOf(site) {
  let candidate = null;
  if (site.argList.length >= 2) candidate = site.argList[1];
  for (const arg of site.argList) {
    if (
      arg.length >= 3 &&
      arg[0].t === "name" &&
      arg[0].v === "mode" &&
      arg[1].t === "op" &&
      arg[1].v === "="
    ) {
      candidate = arg.slice(2);
    }
  }
  if (candidate && candidate.length === 1 && candidate[0].t === "str") {
    return candidate[0].value;
  }
  return null;
}

function scanScope(stmts, assignments) {
  const sites = [];
  for (const stmt of stmts) sites.push(...collectCalls(withoutLambdaBodies(stmt.tokens)));
  const writes = [];
  const renames = [];
  for (const site of sites) {
    if (site.name === "open" && site.argList.length > 0) {
      const mode = modeOf(site);
      if (mode !== null && [...mode].some((ch) => WRITE_MODE_CHARS.has(ch))) {
        writes.push({ target: site.argList[0], line: site.line });
      }
    } else if (WRITE_CALLS.includes(site.name) && site.kind === "attr") {
      writes.push({ target: site.valueTokens, line: site.line });
    }
    if (RENAME_CALLS.includes(site.name) && site.kind === "attr") {
      if (
        site.valueTokens.length === 1 &&
        site.valueTokens[0].t === "name" &&
        site.valueTokens[0].v === "os"
      ) {
        if (site.argList.length > 0) renames.push({ source: site.argList[0], line: site.line });
      } else {
        renames.push({ source: site.valueTokens, line: site.line });
      }
    }
  }
  const rows = [];
  const renamed = new Set(renames.map((r) => serializeExpr(r.source)));
  for (const w of writes) {
    if (renamed.has(serializeExpr(w.target))) continue;
    if (isTempShaped(w.target, assignments)) continue;
    if (isStateShaped(w.target, assignments)) rows.push([w.line, "truncate-write"]);
  }
  if (writes.length > 0 && renames.length > 0) {
    const written = new Set(writes.map((w) => serializeExpr(w.target)));
    const hits = renames.filter((r) => written.has(serializeExpr(r.source))).map((r) => r.line);
    if (hits.length > 0) {
      const hasFsync = sites.some((c) => c.name === "fsync");
      rows.push([Math.min(...hits), hasFsync ? "duplicate-staged-write" : "partial-staged-write"]);
    }
  }
  return rows;
}

function scanSource(text) {
  const lexed = lexPython(text);
  const tree = parseBlocks(logicalLines(text, lexed));
  const moduleAssignments = scopeAssignments(tree.stmts, new Map());
  const rows = [];
  rows.push(...scanScope(tree.stmts, moduleAssignments));
  const visit = (node) => {
    for (const child of node.children) {
      const assignments = scopeAssignments(child.stmts, moduleAssignments);
      rows.push(...scanScope(child.stmts, assignments));
      visit(child);
    }
  };
  visit(tree);
  rows.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  return rows;
}

function declMatches(decl, relpath) {
  const p = decl.path;
  if (p.startsWith("skill:")) {
    const tail = p.slice("skill:".length).split("/");
    const segs = relpath.split("/");
    for (let i = 0; i < segs.length; i += 1) {
      if (segs[i] !== "skills") continue;
      const rest = segs.slice(i + 1);
      if (rest.length === tail.length && rest.every((s, j) => s === tail[j])) return true;
      if (rest.length === tail.length + 1 && rest.slice(1).every((s, j) => s === tail[j]))
        return true;
    }
    return false;
  }
  if (p.endsWith("/**")) {
    const prefix = p.slice(0, -3);
    return relpath === prefix || relpath.startsWith(prefix + "/");
  }
  return relpath === p;
}

function declaredKind(relpath, exceptions) {
  for (const decl of exceptions) {
    if (declMatches(decl, relpath)) return decl.kind;
  }
  return null;
}

export function scan(root, opts = {}) {
  const exceptions = opts.exceptions || EXCEPTIONS;
  const findings = [];
  const foundIn = new Map();
  const scanned = new Set();
  for (const p of walkFilesPy(root, [".py"])) {
    const relpath = relPosix(root, p);
    if (relpath === EXCLUDED_PATH || relpath.startsWith(EXCLUDED_PREFIX)) continue;
    if (relpath.startsWith(TEST_PREFIX)) continue;
    if (relpath === WRITER_HOME || relpath === "writer.py") continue;
    scanned.add(relpath);
    const text = readTextStrict(p);
    if (text === null) continue;
    const declared = declaredKind(relpath, exceptions);
    for (const [lineno, kind] of scanSource(text)) {
      if (!foundIn.has(relpath)) foundIn.set(relpath, []);
      foundIn.get(relpath).push(kind);
      if (declared !== null) continue;
      findings.push(
        makeFinding({
          rule: `writer-uniqueness/${kind}`,
          path: relpath,
          line: lineno,
          detail:
            `${kind} outside the designated writer home (${WRITER_HOME}); ` +
            "route the write through the one writer, or declare the " +
            "seam in the scanner's exception data",
        }),
      );
    }
  }
  for (const decl of exceptions) {
    const covered = [...scanned].filter((relpath) => declMatches(decl, relpath));
    if (covered.length > 0 && !covered.some((relpath) => (foundIn.get(relpath) || []).length > 0)) {
      findings.push(
        makeFinding({
          rule: "writer-uniqueness/stale-exception",
          path: decl.path,
          line: null,
          detail:
            "a declared seam no longer carries a matching write " +
            "pattern; remove or re-argue it in the scanner's " +
            "exception data",
        }),
      );
    }
  }
  return formatResult({
    name: "writer_uniqueness",
    population: { files: scanned.size },
    findings,
  });
}

const STAGED =
  "import os\n\n\ndef save(path, data):\n    tmp = path.with_suffix('.tmp')\n    tmp.write_text(data)\n    os.replace(tmp, path)\n";

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const scanTree = (files) =>
    withTempDir("writer-uniqueness-", (dir) => {
      for (const [rel, text] of Object.entries(files)) writeFile(dir, rel, text);
      return scan(dir);
    });
  let res = scanTree({
    "backend/services/store.py": "def save(data):\n    open('state/store.json', 'w').write(data)\n",
  });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/truncate-write",
    "truncate write to state path",
  );
  res = scanTree({
    "backend/services/store.py": "def save(data):\n    STATE_FILE.write_text(data)\n",
  });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/truncate-write",
    "write_text to state constant",
  );
  res = scanTree({
    "backend/services/report.py":
      "from pathlib import Path\n\n\ndef save(data):\n    Path('out.txt').write_text(data)\n",
  });
  expect(res.findings.length === 0, "write to plain path is clean");
  res = scanTree({ "backend/services/store.py": STAGED });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/partial-staged-write",
    "partial staged write",
  );
  res = scanTree({
    "backend/services/store.py": STAGED.replace(
      "    os.replace(tmp, path)\n",
      "    os.fsync(1)\n    os.replace(tmp, path)\n",
    ),
  });
  expect(
    res.findings.length === 1 &&
      res.findings[0].rule === "writer-uniqueness/duplicate-staged-write",
    "full staged write",
  );
  res = scanTree({ "backend/infra/store.py": STAGED });
  expect(res.findings.length === 0, "declared store seam is clean");
  res = scanTree({ "backend/infra/store.py": "X = 1\n" });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/stale-exception",
    "stale declaration",
  );
  res = scanTree({
    "docs/skills/standalone_export/export.py":
      "def save(data):\n    open('state/store.json', 'w').write(data)\n",
  });
  expect(res.findings.length === 0, "skill declaration covers the flat carrier layout");
  res = scanTree({
    "docs/skills/other_skill/export.py":
      "def save(data):\n    open('state/store.json', 'w').write(data)\n",
  });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/truncate-write",
    "undeclared skill path still convicts",
  );
  res = scanTree({
    "backend/standalone_export/export.py":
      "def save(data):\n    open('state/store.json', 'w').write(data)\n",
  });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "writer-uniqueness/truncate-write",
    "skill declaration needs the skills anchor",
  );
  res = scanTree({ "backend/foundation/writer.py": STAGED });
  expect(res.findings.length === 0, "writer home is never scanned");
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "writer_uniqueness" }, scan, selfTest);
}
