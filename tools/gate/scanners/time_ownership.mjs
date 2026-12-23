// Time-ownership scanner (Node twin of the Python
// registry's time_ownership scanner): one home owns
// date/time derivation. Shape-based scan in the Python
// form's discipline: a thin wrapper performing one
// family's intent is a private copy. The family map is
// data; extend it, not the rules.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import { readTextStrict, relPosix, walkFilesPy } from "../population.mjs";
import {
  collectCalls,
  isSingleName,
  lambdaSpans,
  lexPython,
  logicalLines,
  matchBracket,
  parseBlocks,
} from "../pyast.mjs";

const EXCLUDED_PATH = "backend/foundation/scanners/runtime/time_ownership.py";
const EXCLUDED_PREFIX = "tests/scanners/runtime/test_scanner_time_ownership";

// The family -> home map is scanner data, as in the
// Python form: each family names its one homed module.
export const FAMILIES = {
  parse: { home: "backend/foundation/dates.py", exports: ["parse_iso", "parse_day"] },
  normalize: { home: "backend/foundation/dates.py", exports: ["as_datetime"] },
  format: { home: "backend/foundation/dates.py", exports: ["iso_format", "format_stamp"] },
  epoch: { home: "backend/foundation/dates.py", exports: ["to_epoch"] },
  now: { home: "backend/foundation/dates.py", exports: ["now_utc", "now_stamp"] },
};

// Function-level private copies sanctioned with their
// reason: {path, function, family, kind}. Empty today,
// as in the Python form.
export const SANCTIONED_COPIES = [];

const FOREIGN_MODULES = ["dateutil", "calendar"];

const PARSE_OK = new Set([
  "fromisoformat", "strptime", "replace", "strip", "astimezone",
  "isinstance", "bool", "len", "str",
]);
const EPOCH_OK = new Set([...PARSE_OK, "timestamp", "fromtimestamp", "float", "int", "round"]);
const NOW_OK = new Set([
  "now", "utcnow", "isoformat", "strftime", "timestamp", "astimezone",
  "time", "replace",
]);
const FORMAT_OK = new Set(["isoformat", "strftime", "astimezone"]);
const GMTIME_OK = new Set(["strftime", "gmtime", "localtime", "time"]);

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

function topLevelEquals(tokens) {
  let depth = 0;
  let count = 0;
  let firstIdx = -1;
  tokens.forEach((tok, idx) => {
    if (tok.t !== "op") return;
    if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
    else if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
    else if (tok.v === "=" && depth === 0) {
      count += 1;
      if (firstIdx < 0) firstIdx = idx;
    }
  });
  return { count, firstIdx };
}

function scopeFacts(stmts) {
  const assignments = new Map();
  const returns = [];
  const calls = [];
  for (const stmt of stmts) {
    const toks = stmt.tokens;
    if (toks.length === 0) continue;
    if (toks[0].t === "name" && toks[0].v === "return") {
      if (toks.length > 1) returns.push(toks.slice(1));
    }
    const { count, firstIdx } = topLevelEquals(toks);
    if (
      count === 1 &&
      firstIdx === 1 &&
      toks[0].t === "name" &&
      !(toks[1].t === "op" && toks[1].v === ":")
    ) {
      const name = toks[0].v;
      if (!assignments.has(name)) assignments.set(name, []);
      assignments.get(name).push(toks.slice(2));
    }
    calls.push(...collectCalls(withoutLambdaBodies(toks)));
  }
  const containsCall = (span, names) =>
    collectCalls(span).some((c) => names.includes(c.name));
  const parseDerived = (span, depth) => {
    if (containsCall(span, ["fromisoformat", "strptime"])) return true;
    if (depth === 0) {
      const name = isSingleName(span);
      if (name !== null) {
        return (assignments.get(name) || []).some((v) => parseDerived(v, 1));
      }
    }
    return false;
  };
  const argDerived = (span) => {
    const name = isSingleName(span);
    if (name === null) return false;
    return (assignments.get(name) || []).some((v) => isSingleName(v) !== null);
  };
  const names = new Set(calls.map((c) => c.name));
  const facts = {
    calls: names,
    fromisoformat: names.has("fromisoformat"),
    strptime: names.has("strptime"),
    timestamp: names.has("timestamp"),
    time_time: calls.some(
      (c) =>
        c.name === "time" &&
        c.kind === "attr" &&
        c.valueTokens.length === 1 &&
        c.valueTokens[0].t === "name" &&
        c.valueTokens[0].v === "time",
    ),
    isinstance_dt: calls.some(
      (c) =>
        c.name === "isinstance" &&
        c.kind === "name" &&
        c.argList.length >= 2 &&
        c.argList[1].some((t) => t.t === "name" && t.v === "datetime"),
    ),
    returns_parse: returns.some((r) => parseDerived(r, 0)),
    returns_name: returns.some((r) => isSingleName(r) !== null),
    returns_arg: returns.some((r) => argDerived(r)),
    gmtime: names.has("gmtime"),
    returns_timestamp: returns.some((r) => containsCall(r, ["timestamp"])),
    returns_now: returns.some((r) => containsCall(r, ["now", "utcnow"])),
    returns_format: returns.some((r) => containsCall(r, ["isoformat", "strftime"])),
  };
  facts.date_ops = Boolean(
    facts.fromisoformat ||
      facts.strptime ||
      facts.timestamp ||
      facts.returns_format ||
      facts.returns_now ||
      facts.time_time,
  );
  return facts;
}

function classify(facts) {
  const names = facts.calls;
  const subset = (set) => [...names].every((n) => set.has(n));
  if (
    facts.isinstance_dt &&
    facts.fromisoformat &&
    (facts.returns_name || facts.returns_arg) &&
    facts.returns_parse
  ) {
    return "normalize";
  }
  if ((facts.fromisoformat || facts.strptime) && facts.returns_parse && subset(PARSE_OK)) {
    return "parse";
  }
  if (facts.timestamp && facts.returns_timestamp && subset(EPOCH_OK)) return "epoch";
  if (names.has("strftime") && facts.gmtime && subset(GMTIME_OK)) return "now";
  if (subset(NOW_OK) && (facts.returns_now || facts.time_time)) return "now";
  if (
    facts.returns_format &&
    !(facts.fromisoformat || facts.strptime) &&
    subset(FORMAT_OK)
  ) {
    return "format";
  }
  return null;
}

function importRows(stmts) {
  const rows = [];
  const visit = (toks) => {
    if (toks.length === 0 || toks[0].t !== "name") return;
    if (toks[0].v === "import") {
      const first = toks.slice(1).find((t) => t.t === "name");
      if (first && FOREIGN_MODULES.includes(first.v)) {
        rows.push([toks[0].line, "machinery", first.v]);
      }
    } else if (toks[0].v === "from") {
      const parts = [];
      for (let i = 1; i < toks.length; i += 1) {
        const t = toks[i];
        if (t.t === "name" && t.v === "import") break;
        if (t.t === "name") parts.push(t.v);
      }
      const top = parts[0];
      if (top && FOREIGN_MODULES.includes(top)) {
        rows.push([toks[0].line, "machinery", top]);
      }
    }
  };
  for (const stmt of stmts) visit(stmt.tokens);
  return rows;
}

function sliceRows(stmts) {
  const rows = [];
  for (const stmt of stmts) {
    const toks = stmt.tokens;
    for (let i = 0; i < toks.length; i += 1) {
      const t = toks[i];
      if (t.t !== "name" || t.v !== "isoformat") continue;
      const prev = toks[i - 1];
      const next = toks[i + 1];
      if (!prev || prev.t !== "op" || prev.v !== ".") continue;
      if (!next || next.t !== "op" || next.v !== "(") continue;
      const close = matchBracket(toks, i + 1);
      const after = toks[close + 1];
      if (after && after.t === "op" && after.v === "[") rows.push([t.line, "slice", "isoformat"]);
    }
  }
  return rows;
}

function scanSource(text) {
  const lexed = lexPython(text);
  const tree = parseBlocks(logicalLines(text, lexed));
  const rows = [];
  const allStmts = [];
  const functions = [];
  const visit = (node, prefix) => {
    allStmts.push(...node.stmts, ...(node.headerStmts || []));
    for (const child of node.children) {
      const qual = [...prefix, child.name];
      if (child.kind === "def") {
        functions.push({ node: child, name: child.name });
      }
      visit(child, qual);
    }
  };
  visit(tree, []);
  for (const fn of functions) {
    const facts = scopeFacts(fn.node.stmts);
    if (!facts.date_ops) continue;
    const family = classify(facts);
    if (family) rows.push([fn.node.line, family, fn.name]);
  }
  rows.push(...importRows(allStmts));
  rows.push(...sliceRows(allStmts));
  rows.sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || (a[2] < b[2] ? -1 : 1));
  return rows;
}

function isTestClass(relpath) {
  const parts = relpath.split("/");
  return parts.includes("tests") || parts[parts.length - 1].startsWith("test_");
}

function homes() {
  const map = {};
  for (const [family, spec] of Object.entries(FAMILIES)) map[family] = new Set([spec.home]);
  return map;
}

export function scan(root, opts = {}) {
  const sanctionedCopies = opts.sanctionedCopies || SANCTIONED_COPIES;
  const homeMap = homes();
  const allHomes = new Set(Object.values(FAMILIES).map((s) => s.home));
  const scanned = new Map();
  for (const p of walkFilesPy(root, [".py"])) {
    const relpath = relPosix(root, p);
    if (relpath === EXCLUDED_PATH || relpath.startsWith(EXCLUDED_PREFIX)) continue;
    if (isTestClass(relpath)) continue;
    const text = readTextStrict(p);
    if (text === null) continue;
    scanned.set(relpath, text);
  }
  const findings = [];
  const matchedSanctions = new Set();
  for (const relpath of [...scanned.keys()].sort()) {
    for (const [lineno, family, name] of scanSource(scanned.get(relpath))) {
      if (family === "machinery") {
        if (allHomes.has(relpath)) continue;
        findings.push(
          makeFinding({
            rule: "time-ownership/foreign-machinery",
            path: relpath,
            line: lineno,
            detail:
              `imports ${name} outside the date/time home; calendar ` +
              "arithmetic belongs to the home module named in the " +
              "scanner's family map",
          }),
        );
        continue;
      }
      if (family === "slice") {
        if (allHomes.has(relpath)) continue;
        findings.push(
          makeFinding({
            rule: "time-ownership/instant-slice",
            path: relpath,
            line: lineno,
            detail:
              "an instant's fields are sliced outside the date/time " +
              "home; read them through the home's format family instead",
          }),
        );
        continue;
      }
      if (homeMap[family] && homeMap[family].has(relpath)) continue;
      let sanctioned = false;
      sanctionedCopies.forEach((entry, idx) => {
        if (entry.path === relpath && entry.function === name && entry.family === family) {
          sanctioned = true;
          matchedSanctions.add(idx);
        }
      });
      if (sanctioned) continue;
      const home = FAMILIES[family].home;
      findings.push(
        makeFinding({
          rule: `time-ownership/${family}-copy`,
          path: relpath,
          line: lineno,
          detail:
            `a private ${family} helper outside its home (${home}); ` +
            "extend the home, or sanction the copy in the scanner's " +
            "family map with its reason",
        }),
      );
    }
  }
  sanctionedCopies.forEach((entry, idx) => {
    if (scanned.has(entry.path) && !matchedSanctions.has(idx)) {
      findings.push(
        makeFinding({
          rule: "time-ownership/stale-exception",
          path: entry.path,
          line: null,
          detail:
            "a sanctioned copy in the family map no longer matches " +
            "its family shape; remove or re-argue it",
        }),
      );
    }
  });
  return formatResult({
    name: "time_ownership",
    population: { files: scanned.size },
    findings,
  });
}

const PARSE_COPY =
  "from datetime import datetime\n\n\ndef parse_iso(text):\n    return datetime.fromisoformat(text)\n";

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const scanTree = (files, opts) =>
    withTempDir("time-ownership-", (dir) => {
      for (const [rel, text] of Object.entries(files)) writeFile(dir, rel, text);
      return scan(dir, opts);
    });
  let res = scanTree({ "backend/services/stamps.py": PARSE_COPY });
  expect(res.findings.length === 1 && res.findings[0].rule === "time-ownership/parse-copy", "parse copy outside home");
  res = scanTree({ "backend/foundation/dates.py": PARSE_COPY });
  expect(res.findings.length === 0, "parse copy in home is clean");
  res = scanTree({ "backend/services/stamps.py": "def iso(dt):\n    return dt.isoformat()\n" });
  expect(res.findings.length === 1 && res.findings[0].rule === "time-ownership/format-copy", "format copy");
  res = scanTree({
    "backend/services/stamps.py":
      "from datetime import datetime, timezone\n\n\ndef stamp():\n    return datetime.now(timezone.utc).isoformat()\n",
  });
  expect(res.findings.length === 1 && res.findings[0].rule === "time-ownership/now-copy", "now wrapper");
  res = scanTree({
    "backend/services/check.py":
      "from datetime import datetime\n\n\ndef is_late(text, deadline):\n    parsed = datetime.fromisoformat(text)\n    label = format(parsed, 'x')\n    print(label)\n    return parsed > deadline and len(label) > 0\n",
  });
  expect(res.findings.length === 0, "consumer computation is clean");
  res = scanTree({
    "backend/services/build.py":
      "from datetime import datetime, timezone\n\n\ndef build(deadline):\n    created = datetime.now(timezone.utc)\n    print(created, deadline)\n    return {'ok': created < deadline, 'n': len(str(deadline))}\n",
  });
  expect(res.findings.length === 0, "minting inside a larger function is clean");
  res = scanTree({ "backend/services/stamps.py": "import dateutil.parser\n\n\nX = dateutil.parser\n" });
  expect(res.findings.length === 1 && res.findings[0].rule === "time-ownership/foreign-machinery", "foreign machinery import");
  res = scanTree({ "backend/services/stamps.py": "def day(dt):\n    return dt.isoformat()[:10]\n" });
  expect(res.findings.some((f) => f.rule === "time-ownership/instant-slice"), "instant slice");
  res = scanTree({ "tests/test_stamps.py": PARSE_COPY });
  expect(res.findings.length === 0, "test-class files out of scope");
  const entry = {
    path: "backend/services/stamps.py",
    function: "parse_iso",
    family: "parse",
    kind: "fixture sanction",
  };
  res = scanTree({ "backend/services/stamps.py": PARSE_COPY }, { sanctionedCopies: [entry] });
  expect(res.findings.length === 0, "sanctioned copy is clean");
  res = scanTree({ "backend/services/stamps.py": "X = 1\n" }, { sanctionedCopies: [entry] });
  expect(res.findings.length === 1 && res.findings[0].rule === "time-ownership/stale-exception", "stale sanction fails");
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "time_ownership" }, scan, selfTest);
}
