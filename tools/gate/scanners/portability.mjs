// Portability scanner (Node twin of the Python registry's
// portability scanner): tracked text resolves inside the
// repo. No absolute or home-anchored paths, no specific
// untracked plan files or dated memory logs, and no tracked
// code naming another repository when a repo set is
// provisioned as data.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import { CODE_SUFFIXES, readLinesStrict, relPosix, suffixOf, trackedPaths, walkTracked } from "../population.mjs";

const SCAN_SUFFIXES = [
  ".py", ".md", ".toml", ".yaml", ".yml", ".json", ".ts",
  ".tsx", ".js", ".mjs", ".sh", ".tmpl", ".txt",
];
const EXTRA_FILES = [".gitignore"];

// The scanner mirror tests deliberately seed violating
// strings in fixture trees; their own source is not
// content under scan.
export const EXCLUDED_PREFIX = "tests/scanners/";

// Files that may declare portability-exception directives,
// mirroring the Python form's registry: capture-rendered.mjs
// declares its browser discovery candidates in that file.
export const EXCEPTION_FILES = ["tools/gate/capture-rendered.mjs"];

const MARKER = "portability" + "-exception:";
const EXCEPTION_DIRECTIVE_RE = new RegExp(
  MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*(\\S+)\\s+—\\s+(\\S.*)$",
);

// Python \w is Unicode-aware; this class is its JS form.
const W = "[\\p{L}\\p{M}\\p{N}\\p{Pc}]";
const BOUNDARY = `(?<!${W}|[/.-])`;
const TAIL = `(?:${W}|[.-])`;
const PATH_TAIL = `${TAIL}+(?:/${TAIL}+)*`;

// Pattern sources are built from fragments, as in the
// Python form, so this file's own text never forms a
// full match under its own legs.
const ABS_HOME_RE = new RegExp(BOUNDARY + "/h" + "ome/" + PATH_TAIL, "gu");
const ABS_USERS_RE = new RegExp(BOUNDARY + "/U" + "sers/" + PATH_TAIL, "gu");
const ABS_OPT_RE = new RegExp(BOUNDARY + "/o" + "pt/" + PATH_TAIL, "gu");
const ABS_TMP_RE = new RegExp(BOUNDARY + "/t" + "mp/" + PATH_TAIL, "gu");
const DRIVE_RE = new RegExp(
  `(?<!${W})[A-Za-z]` + ":" + "\\\\" + `|(?<=[\\s"'(=])[A-Za-z]` + ":" + "/",
  "gu",
);
const TILDE_RE = new RegExp(
  BOUNDARY + "~/" + TAIL + `(?:${W}|[./-])*`,
  "gu",
);
const PLAN_FILE_RE = new RegExp(
  "\\.plans/(?!finished/)[\\w.-]+\\.(?:md|json|ya?ml)" +
    "|\\.plans/(?!finished/)[\\w.-]+/" +
    "|\\.plans/finished/[\\w.-]+\\.(?:md|json|ya?ml)",
  "g",
);
const DATED_MEMORY_RE = new RegExp(
  BOUNDARY + "mem" + "ory/\\d{4}-\\d{2}-\\d{2}",
  "gu",
);

const GENERIC_LEGS = [
  ["portability/abs-path", ABS_HOME_RE],
  ["portability/abs-path", ABS_USERS_RE],
  ["portability/abs-path", ABS_OPT_RE],
  ["portability/abs-path", ABS_TMP_RE],
  ["portability/abs-path", DRIVE_RE],
  ["portability/home-path", TILDE_RE],
  ["portability/untracked-ref", PLAN_FILE_RE],
  ["portability/untracked-ref", DATED_MEMORY_RE],
];

const REPO_SET_ENV_VAR = "STARTER_REPO_SET_FILE";
const DEFAULT_REPO_SET_PATH = "var/config/repo-set.txt";

// The one literal-parsing home's semantics (denylist_match
// in the Python form): strip, skip blanks and comments.
export function parseLiterals(lines) {
  return lines
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));
}

// The tracked file set the text scanners share, sans the
// mirror tests (the Python scanned_files contract).
export function scannedFiles(root) {
  const files = [];
  for (const p of walkTracked(root, SCAN_SUFFIXES)) {
    if (relPosix(root, p).startsWith(EXCLUDED_PREFIX)) continue;
    files.push(p);
  }
  const tracked = trackedPaths(root);
  for (const name of EXTRA_FILES) {
    const extra = path.join(root, name);
    if (fs.existsSync(extra) && fs.statSync(extra).isFile()) {
      if (tracked === null || tracked.has(name)) files.push(extra);
    }
  }
  return files;
}

function declaredExceptions(relpath, lines, exceptionFiles) {
  if (!exceptionFiles.includes(relpath)) return new Set();
  const found = new Set();
  for (const line of lines) {
    const m = EXCEPTION_DIRECTIVE_RE.exec(line);
    if (m) found.add(m[1]);
  }
  return found;
}

function scanFile(root, file, exceptionFiles) {
  const relpath = relPosix(root, file);
  const lines = readLinesStrict(file);
  if (lines === null) return [];
  const exceptions = declaredExceptions(relpath, lines, exceptionFiles);
  const findings = [];
  lines.forEach((line, idx) => {
    const lineno = idx + 1;
    if (!exceptionFiles.includes(relpath) && EXCEPTION_DIRECTIVE_RE.test(line)) {
      findings.push(
        makeFinding({
          rule: "portability/exception-misuse",
          path: relpath,
          line: lineno,
          detail: "exception directive in a non-registry file",
        }),
      );
    }
    for (const [rule, pattern] of GENERIC_LEGS) {
      pattern.lastIndex = 0;
      let m;
      while ((m = pattern.exec(line)) !== null) {
        if (exceptions.has(m[0])) continue;
        findings.push(
          makeFinding({
            rule,
            path: relpath,
            line: lineno,
            detail: "non-portable reference (content withheld)",
          }),
        );
        if (m[0].length === 0) pattern.lastIndex += 1;
      }
    }
  });
  return findings;
}

function resolveRepoSet(root) {
  const raw = process.env[REPO_SET_ENV_VAR];
  if (raw) return raw;
  const dflt = path.join(root, DEFAULT_REPO_SET_PATH);
  if (fs.existsSync(dflt)) return dflt;
  return null;
}

function loadRepoSet(root) {
  const repoSetPath = resolveRepoSet(root);
  if (repoSetPath === null) return [];
  let lines;
  try {
    lines = fs.readFileSync(repoSetPath, "utf8").split(/\r?\n/);
  } catch {
    return [];
  }
  return parseLiterals(lines);
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function repoRefFindings(root, exceptionFiles) {
  const own = path.basename(path.resolve(root));
  const names = loadRepoSet(root).filter((n) => n !== own);
  if (names.length === 0) return [];
  const alternation = names
    .slice()
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join("|");
  const pattern = new RegExp(`(?<!${W}|-)(${alternation})(?!${W}|-)`, "gu");
  const findings = [];
  for (const file of walkTracked(root, CODE_SUFFIXES)) {
    const relpath = relPosix(root, file);
    if (relpath.startsWith(EXCLUDED_PREFIX)) continue;
    const lines = readLinesStrict(file);
    if (lines === null) continue;
    const exceptions = declaredExceptions(relpath, lines, exceptionFiles);
    lines.forEach((line, idx) => {
      pattern.lastIndex = 0;
      let m;
      while ((m = pattern.exec(line)) !== null) {
        if (!exceptions.has(m[0])) {
          findings.push(
            makeFinding({
              rule: "portability/external-repo-ref",
              path: relpath,
              line: idx + 1,
              detail:
                `tracked code names external repository '${m[1]}'; ` +
                "repositories are referenced through registry/config " +
                "data, not literals",
            }),
          );
        }
        if (m[0].length === 0) pattern.lastIndex += 1;
      }
    });
  }
  return findings;
}

export function scan(root, opts = {}) {
  const exceptionFiles = opts.exceptionFiles || EXCEPTION_FILES;
  const files = scannedFiles(root);
  const findings = [];
  for (const file of files) findings.push(...scanFile(root, file, exceptionFiles));
  findings.push(...repoRefFindings(root, exceptionFiles));
  return formatResult({
    name: "portability",
    population: { files: files.length },
    findings,
  });
}

function selfTest() {
  let ok = true;
  const rulesOf = (res) => [...new Set(res.findings.map((f) => f.rule))].sort();
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const scanText = (text, rel = "note.md") =>
    withTempDir("portability-", (dir) => {
      writeFile(dir, rel, text);
      return scan(dir);
    });
  expect(scanText("kits live in backend/domain\n").verdict === "PASS", "clean text");
  expect(
    JSON.stringify(rulesOf(scanText("see " + "/h" + "ome/someone/x.py\n"))) ===
      JSON.stringify(["portability/abs-path"]),
    "absolute home path",
  );
  expect(
    JSON.stringify(rulesOf(scanText("config at ~/private.yaml\n"))) ===
      JSON.stringify(["portability/home-path"]),
    "tilde path",
  );
  expect(
    JSON.stringify(rulesOf(scanText("see .plans/2026-01-01-example.md\n"))) ===
      JSON.stringify(["portability/untracked-ref"]),
    "specific plan file",
  );
  expect(
    scanText("plans live under .plans/ here\n").verdict === "PASS",
    "bare plans directory",
  );
  expect(
    JSON.stringify(rulesOf(scanText("logged in memory/2026-01-01\n"))) ===
      JSON.stringify(["portability/untracked-ref"]),
    "dated memory log",
  );
  expect(
    JSON.stringify(rulesOf(scanText("path " + "C:" + "\\" + "work\n"))) ===
      JSON.stringify(["portability/abs-path"]),
    "windows drive path",
  );
  const needle = "/h" + "ome/someone/x.py";
  const leak = scanText(`see ${needle}\n`);
  expect(
    leak.findings.every((f) => !f.detail.includes(needle)),
    "findings never print matched content",
  );
  // Repo-set leg: provisioned set, code convicted, docs clean.
  withTempDir("portability-set-", (dir) => {
    writeFile(dir, "var/config/repo-set.txt", "other-repo\n");
    writeFile(dir, "tool.py", "TARGET = 'other-repo'\n");
    writeFile(dir, "notes.md", "the other-repo gate runs nightly\n");
    const res = scan(dir);
    expect(
      JSON.stringify(rulesOf(res)) ===
        JSON.stringify(["portability/external-repo-ref"]),
      "repo-set code reference",
    );
    expect(res.findings[0].path === "tool.py", "repo-set finding path");
  });
  withTempDir("portability-set2-", (dir) => {
    writeFile(dir, "tool.py", "TARGET = 'other-repo'\n");
    expect(scan(dir).verdict === "PASS", "unprovisioned set is silent");
  });
  // A directive in a non-registry file convicts as misuse
  // and does not exempt.
  withTempDir("portability-exc-", (dir) => {
    writeFile(dir, "var/config/repo-set.txt", "other-repo\n");
    writeFile(
      dir,
      "tool.py",
      "# portability-exception: other-repo — programme declarations\n" +
        "TARGET = 'other-repo'\n",
    );
    const rs = rulesOf(scan(dir));
    expect(rs.includes("portability/exception-misuse"), "directive misuse");
    expect(rs.includes("portability/external-repo-ref"), "directive does not exempt");
  });
  // A directive in a registry file exempts its exact string.
  withTempDir("portability-exc2-", (dir) => {
    writeFile(dir, "var/config/repo-set.txt", "other-repo\n");
    writeFile(
      dir,
      "registry.py",
      "# portability-exception: other-repo — programme declarations\n" +
        "PROGRAMMES = ('other-repo',)\n",
    );
    const res = scan(dir, { exceptionFiles: ["registry.py"] });
    expect(res.verdict === "PASS", "registry directive exempts");
  });
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "portability" }, scan, selfTest);
}
