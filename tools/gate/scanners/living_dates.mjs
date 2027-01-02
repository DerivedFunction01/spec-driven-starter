// Scanner: living_dates. No dates in living docs or
// comments; dates as data pass. Full mechanism in
// tools/gate/scanners.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import {
  EXCLUDED_PREFIXES,
  PY_SKIP_DIRS,
  pySplitLines,
  readTextStrict,
  relPosix,
  suffixOf,
  trackedPaths,
  walkFilesPy,
} from "../population.mjs";
import { lexPython, logicalLines, parseBlocks } from "../pyast.mjs";

const DOC_SUFFIXES = [".md"];
const PYTHON_SUFFIXES = [".py"];
const SCRIPT_SUFFIXES = [".ts", ".tsx", ".js", ".jsx", ".mjs"];
const SCAN_SUFFIXES = [...DOC_SUFFIXES, ...PYTHON_SUFFIXES, ...SCRIPT_SUFFIXES];
const CONFIG_SUFFIXES = [".toml", ".yaml", ".yml", ".cfg", ".ini"];
const CONFIG_NAMES = new Set([".gitignore"]);
const ALL_SUFFIXES = [...SCAN_SUFFIXES, ...CONFIG_SUFFIXES];
const EXCLUDED_PREFIX = "tests/scanners/";
const ARCHIVE_DIR_NAMES = new Set([
  "run-log",
  "run-logs",
  "run_log",
  "run_logs",
  "dated-logs",
  "dated_logs",
]);
const DATE_DIR_RE = /^\d{4}-\d{2}-\d{2}$/;

const MONTH =
  "(?:January|February|March|April|May|June|July|August|" +
  "September|October|November|December|" +
  "Jan\\.?|Feb\\.?|Mar\\.?|Apr\\.?|Jun\\.?|Jul\\.?|Aug\\.?|" +
  "Sep\\.?|Sept\\.?|Oct\\.?|Nov\\.?|Dec\\.?)";
const DATE_LEGS = [
  ["living-dates/iso-date", /\b\d{4}-\d{2}-\d{2}\b/],
  ["living-dates/iso-date", /\b\d{4}\/\d{2}\/\d{2}\b/],
  [
    "living-dates/month-date",
    new RegExp("\\b" + MONTH + "\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}\\b"),
  ],
  [
    "living-dates/month-date",
    new RegExp("\\b\\d{1,2}(?:st|nd|rd|th)?\\s+" + MONTH + "\\s+\\d{4}\\b"),
  ],
  ["living-dates/month-date", new RegExp("\\b" + MONTH + "\\s+\\d{4}\\b")],
  ["living-dates/date-parenthetical", /\(\s*(?:19|20)\d{2}\s*\)/],
];

function isArchive(relpath) {
  const parts = relpath.split("/");
  const dirs = parts.slice(0, -1);
  for (let idx = 0; idx < dirs.length; idx += 1) {
    const part = dirs[idx];
    if (ARCHIVE_DIR_NAMES.has(part) || DATE_DIR_RE.test(part)) return true;
    if (part === ".plans" && idx + 1 < dirs.length && dirs[idx + 1] === "finished") {
      return true;
    }
  }
  return false;
}

function inPopulation(p) {
  const name = p.split("/").pop();
  return ALL_SUFFIXES.includes(suffixOf(name)) || CONFIG_NAMES.has(name);
}

function walkNamed(root) {
  const found = [];
  function visit(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const ent of entries) {
      if (ent.isDirectory()) {
        if (!PY_SKIP_DIRS.has(ent.name)) visit(path.join(dir, ent.name));
      } else if (ent.isFile() && CONFIG_NAMES.has(ent.name)) {
        found.push(path.join(dir, ent.name));
      }
    }
  }
  if (fs.existsSync(root)) visit(root);
  return found;
}

function population(root) {
  const tracked = trackedPaths(root);
  let candidates;
  if (tracked !== null) {
    candidates = [...tracked].sort().map((name) => path.join(root, name));
  } else {
    candidates = [...walkFilesPy(root, ALL_SUFFIXES), ...walkNamed(root)];
  }
  const files = [];
  for (const p of candidates) {
    let isFile = false;
    try {
      isFile = fs.statSync(p).isFile();
    } catch {
      isFile = false;
    }
    if (!isFile || !inPopulation(p)) continue;
    const relpath = relPosix(root, p);
    if (
      relpath.startsWith(EXCLUDED_PREFIX) ||
      EXCLUDED_PREFIXES.some((p) => relpath.startsWith(p)) ||
      isArchive(relpath)
    ) {
      continue;
    }
    files.push(p);
  }
  return files;
}

function dateFindings(relpath, lineno, text) {
  const findings = [];
  for (const [rule, pattern] of DATE_LEGS) {
    if (pattern.test(text)) {
      findings.push(
        makeFinding({
          rule,
          path: relpath,
          line: lineno,
          detail: "date in a living document or comment (content withheld)",
        }),
      );
    }
  }
  return findings;
}

function findSpanClose(line, start, run) {
  let index = start;
  while (index < line.length) {
    if (line[index] !== "`") {
      index += 1;
      continue;
    }
    let runEnd = index;
    while (runEnd < line.length && line[runEnd] === "`") runEnd += 1;
    if (runEnd - index === run) return runEnd;
    index = runEnd;
  }
  return null;
}

function maskCodeSpans(line) {
  const chars = line.split("");
  let index = 0;
  while (index < line.length) {
    if (line[index] !== "`") {
      index += 1;
      continue;
    }
    let runEnd = index;
    while (runEnd < line.length && line[runEnd] === "`") runEnd += 1;
    const close = findSpanClose(line, runEnd, runEnd - index);
    if (close === null) {
      index = runEnd;
      continue;
    }
    for (let pos = index; pos < close; pos += 1) chars[pos] = " ";
    index = close;
  }
  return chars.join("");
}

function maskDocLines(text) {
  const masked = [];
  let fenceChar = "";
  for (const line of pySplitLines(text)) {
    const stripped = line.replace(/^\s+/, "");
    if (fenceChar) {
      masked.push("");
      if (stripped.startsWith(fenceChar.repeat(3))) fenceChar = "";
      continue;
    }
    if (stripped.startsWith("```") || stripped.startsWith("~~~")) {
      fenceChar = stripped[0];
      masked.push("");
      continue;
    }
    masked.push(maskCodeSpans(line));
  }
  return masked;
}

function scanDoc(root, p, text) {
  const relpath = relPosix(root, p);
  const findings = [];
  maskDocLines(text).forEach((line, idx) => {
    findings.push(...dateFindings(relpath, idx + 1, line));
  });
  return findings;
}

// (line, text) surfaces for Python comments and docstring
// lines, via the shared structural reader.
function pythonSurfaces(text) {
  const lexed = lexPython(text);
  const surfaces = lexed.comments.map((c) => [c.line, c.text]);
  const lines = pySplitLines(text);
  const tree = parseBlocks(logicalLines(text, lexed));
  const docstringSpan = (node) => {
    const first = node.stmts[0];
    if (!first) return;
    const toks = first.tokens;
    if (toks.length === 0 || toks.some((t) => t.t !== "str")) return;
    if (toks.some((t) => /[fb]/i.test(t.prefix || ""))) return;
    for (let ln = toks[0].line; ln <= toks[toks.length - 1].endLine; ln += 1) {
      surfaces.push([ln, lines[ln - 1] || ""]);
    }
  };
  const visit = (node) => {
    docstringSpan(node);
    for (const child of node.children) visit(child);
  };
  visit(tree);
  return surfaces;
}

// (line, text) surfaces for TS/JS comments, lexed by hand
// in the Python form's exact discipline: strings and
// template literals are skipped, a date in a regex counts.
function scriptSurfaces(text) {
  const surfaces = [];
  let index = 0;
  let lineno = 1;
  const length = text.length;
  while (index < length) {
    const char = text[index];
    const nxt = index + 1 < length ? text[index + 1] : "";
    if (char === "\n") {
      lineno += 1;
      index += 1;
    } else if (char === "/" && nxt === "/") {
      let end = text.indexOf("\n", index);
      if (end === -1) end = length;
      surfaces.push([lineno, text.slice(index, end)]);
      index = end;
    } else if (char === "/" && nxt === "*") {
      let end = text.indexOf("*/", index + 2);
      if (end === -1) end = length - 2;
      const segment = text.slice(index, end + 2);
      segment.split("\n").forEach((part, off) => {
        surfaces.push([lineno + off, part]);
      });
      lineno += (segment.match(/\n/g) || []).length;
      index = end + 2;
    } else if (char === "'" || char === '"' || char === "`") {
      const quote = char;
      index += 1;
      while (index < length) {
        if (text[index] === "\\") {
          index += 2;
          continue;
        }
        if (text[index] === "\n") lineno += 1;
        if (text[index] === quote) {
          index += 1;
          break;
        }
        index += 1;
      }
    } else {
      index += 1;
    }
  }
  return surfaces;
}

function scanCode(root, p, text) {
  const relpath = relPosix(root, p);
  const surfaces = PYTHON_SUFFIXES.includes(suffixOf(p))
    ? pythonSurfaces(text)
    : scriptSurfaces(text);
  const findings = [];
  for (const [lineno, surface] of surfaces) {
    findings.push(...dateFindings(relpath, lineno, surface));
  }
  return findings;
}

// (line, comment) surfaces for hash-comment config files:
// a comment runs from an unquoted # to end of line.
function hashCommentSurfaces(text) {
  const surfaces = [];
  pySplitLines(text).forEach((line, idx) => {
    let quote = "";
    let index = 0;
    while (index < line.length) {
      const char = line[index];
      if (quote) {
        if (char === "\\" && quote === '"') {
          index += 2;
          continue;
        }
        if (char === quote) {
          if (quote === "'" && line[index + 1] === "'") {
            index += 2;
            continue;
          }
          quote = "";
        }
        index += 1;
        continue;
      }
      if (char === "'" || char === '"') {
        quote = char;
        index += 1;
        continue;
      }
      if (char === "#") {
        surfaces.push([idx + 1, line.slice(index)]);
        break;
      }
      index += 1;
    }
  });
  return surfaces;
}

function scanConfig(root, p, text) {
  const relpath = relPosix(root, p);
  const name = p.split("/").pop();
  let surfaces;
  if (CONFIG_NAMES.has(name)) {
    surfaces = pySplitLines(text)
      .map((line, idx) => [idx + 1, line])
      .filter(([, line]) => line.startsWith("#"));
  } else {
    surfaces = hashCommentSurfaces(text);
  }
  const findings = [];
  for (const [lineno, surface] of surfaces) {
    findings.push(...dateFindings(relpath, lineno, surface));
  }
  return findings;
}

export function scan(root) {
  const files = population(root);
  const findings = [];
  for (const p of files) {
    const text = readTextStrict(p);
    if (text === null) continue;
    const name = p.split("/").pop();
    if (DOC_SUFFIXES.includes(suffixOf(name))) {
      findings.push(...scanDoc(root, p, text));
    } else if (CONFIG_NAMES.has(name) || CONFIG_SUFFIXES.includes(suffixOf(name))) {
      findings.push(...scanConfig(root, p, text));
    } else {
      findings.push(...scanCode(root, p, text));
    }
  }
  return formatResult({
    name: "living_dates",
    population: { files: files.length },
    findings,
  });
}

const ISO = "2026" + "-11" + "-23";

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const rulesOf = (res) => [...new Set(res.findings.map((f) => f.rule))].sort();
  const scanTree = (files) =>
    withTempDir("living-dates-", (dir) => {
      for (const [rel, text] of Object.entries(files)) writeFile(dir, rel, text);
      return scan(dir);
    });
  let res = scanTree({ "mod.py": `# cache warmed on ${ISO}\nx = 1\n` });
  expect(
    JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]' && res.findings[0].line === 1,
    "dated python comment",
  );
  res = scanTree({ "mod.py": `"""Behaviour as of ${ISO}."""\n\nx = 1\n` });
  expect(JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]', "dated docstring");
  res = scanTree({ "note.md": "Shipped in November 2026.\n" });
  expect(JSON.stringify(rulesOf(res)) === '["living-dates/month-date"]', "dated doc line");
  res = scanTree({ "note.md": "the old behaviour (2026) is gone\n" });
  expect(
    JSON.stringify(rulesOf(res)) === '["living-dates/date-parenthetical"]',
    "date parenthetical",
  );
  res = scanTree({ "app.ts": `// warmed on ${ISO}\nexport const x = 1\n` });
  expect(JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]', "dated script comment");
  res = scanTree({ "mod.py": `STAMP = "${ISO}"\n\n\ndef stamp():\n    return STAMP\n` });
  expect(res.findings.length === 0, "date string literal in code passes");
  res = scanTree({ "app.ts": `export const STAMP = "${ISO}"\n` });
  expect(res.findings.length === 0, "date string literal in script passes");
  res = scanTree({
    [".plans/finished/" + "old-plan.md"]: `ruled on ${ISO}\n`,
    "run-logs/gate.md": `gate ran ${ISO}\n`,
    [`logs/${ISO}/run.md`]: `run of ${ISO}\n`,
  });
  expect(res.findings.length === 0, "archive paths pass");
  res = scanTree({
    "note.md": "the cache warms before the gate reads it\n",
    "mod.py": "# the cache warms first\nx = 1\n",
    "app.ts": "/* the cache warms first */\nexport const x = 1\n",
  });
  expect(res.findings.length === 0, "clean tree passes");
  res = scanTree({ "note.md": `shipped ${ISO}\n` });
  expect(
    res.findings.every((f) => !f.detail.includes(ISO)),
    "findings withhold content",
  );
  res = scanTree({ "note.md": `Run \`report --day ${ISO}\` to rebuild.\n` });
  expect(res.findings.length === 0, "date in doc code span passes");
  res = scanTree({
    "note.md": "Example:\n\n```\nreport --day " + ISO + "\n```\n",
    "guide.md": "Example:\n\n~~~\nreport --day " + ISO + "\n~~~\n",
  });
  expect(res.findings.length === 0, "date in fenced block passes");
  res = scanTree({ "note.md": `Shipped ${ISO}; run \`report\` to check.\n` });
  expect(
    JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]' && res.findings[0].line === 1,
    "prose beside code span fails",
  );
  res = scanTree({ ".gitignore": `# bundle corpus; retired ${ISO}\n*.log\n` });
  expect(JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]', "dated gitignore comment");
  res = scanTree({ ".gitignore": `build#${ISO}/\n` });
  expect(res.findings.length === 0, "gitignore hash inside pattern passes");
  res = scanTree({ "pyproject.toml": `# floor raised ${ISO}\n[project]\n` });
  expect(JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]', "dated toml comment");
  res = scanTree({ "pyproject.toml": `day = "${ISO}"\n` });
  expect(res.findings.length === 0, "date in toml string value passes");
  res = scanTree({ "config.yaml": `day: "${ISO}"\n` });
  expect(res.findings.length === 0, "date in yaml string value passes");
  res = scanTree({ "config.yaml": `note: "release #${ISO} build"\n` });
  expect(res.findings.length === 0, "hash in quoted yaml value starts no comment");
  res = scanTree({ "config.yaml": `day: today # verified ${ISO}\n` });
  expect(
    JSON.stringify(rulesOf(res)) === '["living-dates/iso-date"]' && res.findings[0].line === 1,
    "yaml trailing comment fails",
  );
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "living_dates" }, scan, selfTest);
}
