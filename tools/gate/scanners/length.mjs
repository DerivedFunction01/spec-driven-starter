// File-length scanner (Node twin of the Python registry's
// length scanner): cap and creep band against HEAD. Over
// the cap is an error; tracked files are the population,
// and band growth past HEAD is an error.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import {
  CODE_SUFFIXES,
  EXCLUDED_PREFIXES,
  headLineCount,
  pySplitLines,
  readTextStrict,
  relPosix,
  suffixOf,
  trackedPaths,
  walkFilesPy,
} from "../population.mjs";

export const MAX_LINES = 800;
export const CREEP_LINES = 700;

function isSuite(p) {
  const name = p.split("/").pop();
  const sfx = suffixOf(name);
  const stem = sfx ? name.slice(0, -sfx.length) : name;
  return (
    name.startsWith("test_") ||
    stem.endsWith("_test") ||
    name.includes(".test.") ||
    name.includes(".spec.")
  );
}

function trackedPopulation(root) {
  let stdout;
  try {
    stdout = execFileSync("git", ["-C", root, "ls-files"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 30000,
    });
  } catch {
    return null;
  }
  const found = new Map();
  for (const line of stdout.split(/\r?\n/)) {
    const relpath = line.trim();
    if (EXCLUDED_PREFIXES.some((p) => relpath.startsWith(p))) continue;
    if (relpath && CODE_SUFFIXES.includes(suffixOf(relpath))) {
      found.set(relpath, path.join(root, relpath));
    }
  }
  return found;
}

function population(root) {
  const tracked = trackedPopulation(root);
  if (tracked !== null) return tracked;
  const found = new Map();
  for (const p of walkFilesPy(root, CODE_SUFFIXES)) {
    found.set(relPosix(root, p), p);
  }
  return found;
}

export function scan(root) {
  const pop = population(root);
  const findings = [];
  for (const relpath of [...pop.keys()].sort()) {
    const text = readTextStrict(pop.get(relpath));
    if (text === null) continue;
    const count = pySplitLines(text).length;
    if (count > MAX_LINES) {
      findings.push(
        makeFinding({
          rule: "length/file-length",
          path: relpath,
          line: null,
          detail:
            `${count} lines exceeds the ${MAX_LINES}-line cap; ` +
            "promote to a module split by intent",
        }),
      );
    } else if (count >= CREEP_LINES && !isSuite(relpath)) {
      const head = headLineCount(root, relpath);
      if (head !== null && count > head) {
        findings.push(
          makeFinding({
            rule: "length/band-growth",
            path: relpath,
            line: null,
            detail:
              `${count} lines, grown from ${head} at HEAD while in ` +
              `the creep band (${CREEP_LINES}-${MAX_LINES}); band ` +
              "files may not grow — decompose instead",
          }),
        );
      } else {
        findings.push(
          makeFinding({
            rule: "length/creep-band",
            path: relpath,
            line: null,
            severity: "notice",
            detail:
              `${count} lines is in the creep band ` +
              `(${CREEP_LINES}-${MAX_LINES}); decompose along real ` +
              "seams before the cap forces it",
          }),
        );
      }
    }
  }
  return formatResult({
    name: "length",
    population: { files: pop.size },
    findings,
  });
}

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const lines = (n) => "x = 1\n".repeat(n);
  withTempDir("length-", (dir) => {
    writeFile(dir, "mod.py", lines(MAX_LINES + 1));
    const res = scan(dir);
    expect(
      res.findings.length === 1 && res.findings[0].rule === "length/file-length",
      "over-cap file",
    );
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "mod.py", lines(MAX_LINES));
    expect(scan(dir).errors === 0, "at cap is clean");
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "frontend/app.js", "let x = 1;\n".repeat(MAX_LINES + 1));
    const res = scan(dir);
    expect(
      res.findings.length === 1 && res.findings[0].path === "frontend/app.js",
      "frontend script over cap",
    );
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "mod.py", lines(CREEP_LINES + 10));
    const res = scan(dir);
    expect(
      res.findings.length === 1 &&
        res.findings[0].rule === "length/creep-band" &&
        res.findings[0].severity === "notice" &&
        res.errors === 0,
      "band file is notice only",
    );
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "tests/test_widget.py", lines(CREEP_LINES + 10));
    expect(scan(dir).findings.length === 0, "suite in band is clean");
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "tests/conftest.py", lines(CREEP_LINES + 10));
    const res = scan(dir);
    expect(
      res.findings.length === 1 && res.findings[0].rule === "length/creep-band",
      "support file in band is notice",
    );
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "ui/Widget.tsx", "let x = 1;\n".repeat(MAX_LINES + 1));
    expect(scan(dir).findings[0]?.rule === "length/file-length", "tsx over cap");
  });
  withTempDir("length-", (dir) => {
    writeFile(dir, "ops/trim.sh", "echo x\n".repeat(MAX_LINES + 1));
    const res = scan(dir);
    expect(
      res.findings.length === 1 && res.findings[0].path === "ops/trim.sh",
      "shell over cap",
    );
  });
  // Band growth against HEAD, where git answers.
  try {
    withTempDir("length-git-", (dir) => {
      const git = (...a) =>
        execFileSync("git", ["-C", dir, "-c", "user.email=t@e.c", "-c", "user.name=T", ...a], {
          stdio: "ignore",
        });
      git("init", "-q");
      writeFile(dir, "mod.py", lines(CREEP_LINES + 5));
      git("add", "mod.py");
      git("commit", "-q", "-m", "seed");
      let res = scan(dir);
      expect(res.errors === 0 && res.findings.length === 1, "band unchanged is notice");
      writeFile(dir, "mod.py", lines(CREEP_LINES + 10));
      res = scan(dir);
      expect(
        res.errors === 1 && res.findings[0].rule === "length/band-growth",
        "band grown past HEAD errors",
      );
    });
  } catch {
    console.log("  self-test note: git unavailable, band-growth case skipped");
  }
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "length" }, scan, selfTest);
}
