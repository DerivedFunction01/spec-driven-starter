// Denylist scanner (Node twin of the Python registry's
// denylist scanner): personal literals from an untracked
// file. STARTER_DENYLIST_FILE wins, never falling back;
// else the default under var/config/ applies when present.
// No list, no findings; matching is the shared semantics:
// a line matches when it contains a provisioned literal in
// any case variant of either side.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import { readLinesStrict, relPosix } from "../population.mjs";
import { parseLiterals, scannedFiles } from "./portability.mjs";

const DENYLIST_ENV_VAR = "STARTER_DENYLIST_FILE";
const DEFAULT_DENYLIST_PATH = "var/config/denylist.txt";

function resolveDenylist(root) {
  const raw = process.env[DENYLIST_ENV_VAR];
  if (raw) return { file: raw, fromEnv: true };
  const dflt = path.join(root, DEFAULT_DENYLIST_PATH);
  if (fs.existsSync(dflt)) return { file: dflt, fromEnv: false };
  return { file: null, fromEnv: false };
}

function loadDenylist(root) {
  const { file } = resolveDenylist(root);
  if (file === null) return [];
  let lines;
  try {
    lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  } catch {
    return [];
  }
  return parseLiterals(lines);
}

// Case-insensitive containment, the denylist_match
// semantics. JS toLowerCase stands in for Python
// casefold; the two differ only on a few characters
// (notably ß), recorded in the fixtures README.
function lineMatches(line, literals) {
  const folded = line.toLowerCase();
  return literals.some((lit) => folded.includes(lit.toLowerCase()));
}

export function scan(root) {
  const literals = loadDenylist(root);
  const files = scannedFiles(root);
  if (literals.length === 0) {
    return formatResult({
      name: "denylist",
      population: { files: files.length, literals: 0 },
      findings: [],
    });
  }
  const { file } = resolveDenylist(root);
  let denylistReal = null;
  if (file !== null) {
    try {
      denylistReal = fs.realpathSync(file);
    } catch {
      denylistReal = null;
    }
  }
  const findings = [];
  for (const p of files) {
    if (denylistReal !== null) {
      try {
        if (fs.realpathSync(p) === denylistReal) continue;
      } catch {
        /* the denylist itself is never scanned */
      }
    }
    const lines = readLinesStrict(p);
    if (lines === null) continue;
    lines.forEach((line, idx) => {
      if (lineMatches(line, literals)) {
        // NEVER include the literal or the line content here.
        findings.push(
          makeFinding({
            rule: "denylist/personal",
            path: relPosix(root, p),
            line: idx + 1,
            detail: "personal denylist literal present (content withheld)",
          }),
        );
      }
    });
  }
  return formatResult({
    name: "denylist",
    population: { files: files.length, literals: literals.length },
    findings,
  });
}

const LITERAL = "Zxqwv Testperson";

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const saved = process.env[DENYLIST_ENV_VAR];
  const restore = () => {
    if (saved === undefined) delete process.env[DENYLIST_ENV_VAR];
    else process.env[DENYLIST_ENV_VAR] = saved;
  };
  try {
    delete process.env[DENYLIST_ENV_VAR];
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "note.md", "plain text\n");
      expect(scan(dir).verdict === "PASS", "unprovisioned reports nothing");
    });
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "list.txt", LITERAL + "\n");
      writeFile(dir, "note.md", `ask ${LITERAL} about it\n`);
      process.env[DENYLIST_ENV_VAR] = path.join(dir, "list.txt");
      const res = scan(dir);
      const errors = res.findings.filter((f) => f.severity === "error");
      expect(errors.length === 1 && errors[0].path === "note.md", "env literal errors");
      expect(
        res.findings.every((f) => !JSON.stringify(f).includes(LITERAL)),
        "findings never print the literal",
      );
    });
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "list.txt", LITERAL + "\n");
      writeFile(dir, "note.md", `ask ${LITERAL.toLowerCase()} about it\n`);
      process.env[DENYLIST_ENV_VAR] = path.join(dir, "list.txt");
      expect(scan(dir).errors === 1, "case variant errors");
    });
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "list.txt", LITERAL + "\n");
      writeFile(dir, "note.md", "the ZxqwvTestperson seam\n");
      process.env[DENYLIST_ENV_VAR] = path.join(dir, "list.txt");
      expect(scan(dir).verdict === "PASS", "joined words are not a case variant");
      writeFile(dir, "note.md", "ask ZXQWV TESTPERSON about it\n");
      expect(scan(dir).errors === 1, "shouting case matches");
    });
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "list.txt", LITERAL + "\n");
      process.env[DENYLIST_ENV_VAR] = path.join(dir, "list.txt");
      expect(scan(dir).verdict === "PASS", "the list itself is never scanned");
    });
    withTempDir("denylist-", (dir) => {
      writeFile(dir, "var/config/denylist.txt", LITERAL + "\n");
      writeFile(dir, "note.md", `ask ${LITERAL} about it\n`);
      process.env[DENYLIST_ENV_VAR] = path.join(dir, "missing.txt");
      expect(scan(dir).verdict === "PASS", "unreadable env path does not fall back");
    });
    withTempDir("denylist-", (dir) => {
      delete process.env[DENYLIST_ENV_VAR];
      writeFile(dir, "var/config/denylist.txt", LITERAL + "\n");
      writeFile(dir, "note.md", `ask ${LITERAL} about it\n`);
      expect(scan(dir).errors === 1, "default path provisions");
    });
  } finally {
    restore();
  }
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "denylist" }, scan, selfTest);
}
