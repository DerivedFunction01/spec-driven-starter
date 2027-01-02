// File discovery shared by the registry-port scanners
// (tools/gate/scanners/), mirroring the Python scanners'
// files.py semantics: the same skip set, the same tracked
// filter, the same strict UTF-8 read discipline.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// The Python walk's skip set (files.py SKIP_DIRS): a
// directory part with one of these names is never source.
export const PY_SKIP_DIRS = new Set([
  ".git",
  ".plans",
  "__pycache__",
  "node_modules",
  "var",
  "workbench",
  ".venv",
]);

// The tracked-code suffix set (files.py CODE_SUFFIXES).
export const CODE_SUFFIXES = [".py", ".js", ".mjs", ".ts", ".tsx", ".css", ".sh"];
// Repo-relative prefixes never in a whole-tree population
// (files.py EXCLUDED_PREFIXES): the gate's fixture corpus.
export const EXCLUDED_PREFIXES = ["tools/gate/fixtures/"];

export function relPosix(root, target) {
  return path.relative(root, target).split(path.sep).join("/");
}

// Python Path(name).suffix: the final dot segment of the
// basename, empty for dotfiles and trailing dots.
export function suffixOf(name) {
  const base = name.split("/").pop();
  const idx = base.lastIndexOf(".");
  if (idx <= 0) return "";
  return base.slice(idx);
}

const LINE_BOUNDARY = /\r\n|\r|\n|\v|\f|\x1c|\x1d|\x1e|\x85|\u2028|\u2029/;

// Python str.splitlines(): boundaries as Python draws them,
// and no trailing empty piece after a final boundary.
export function pySplitLines(text) {
  if (text === "") return [];
  const parts = text.split(LINE_BOUNDARY);
  if (parts.length > 0 && parts[parts.length - 1] === "") parts.pop();
  return parts;
}

// Strict UTF-8 read: text, or null when the file cannot be
// read or decoded (the Python scanners skip such files).
export function readTextStrict(file) {
  try {
    const buf = fs.readFileSync(file);
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    return null;
  }
}

export function readLinesStrict(file) {
  const text = readTextStrict(file);
  return text === null ? null : pySplitLines(text);
}

// All files under root with one of the suffixes, sorted,
// under the Python walk's skip discipline.
export function walkFilesPy(root, suffixes) {
  if (!fs.existsSync(root)) return [];
  const wanted = new Set(suffixes);
  const out = [];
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
      } else if (ent.isFile()) {
        if (!wanted.has(suffixOf(ent.name))) continue;
        const full = path.join(dir, ent.name);
        if (EXCLUDED_PREFIXES.some((p) => relPosix(root, full).startsWith(p))) continue;
        out.push(full);
      }
    }
  }
  visit(root);
  return out;
}

// Tracked repo-relative POSIX paths, or null when git
// cannot answer (the Python tracked_paths contract).
export function trackedPaths(root) {
  try {
    const stdout = execFileSync("git", ["-C", root, "ls-files"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 30000,
    });
    return new Set(
      stdout
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0),
    );
  } catch {
    return null;
  }
}

// Walked files in the tracked set when git answers, else
// the walk itself (the Python walk_tracked contract).
export function walkTracked(root, suffixes) {
  const tracked = trackedPaths(root);
  const walked = walkFilesPy(root, suffixes);
  if (tracked === null) return walked;
  return walked.filter((p) => tracked.has(relPosix(root, p)));
}

// Line count of a path at HEAD, or null when absent or
// git cannot answer (the length scanner's head count).
export function headLineCount(root, relpath) {
  try {
    const stdout = execFileSync("git", ["-C", root, "show", `HEAD:${relpath}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 30000,
      maxBuffer: 64 * 1024 * 1024,
    });
    return pySplitLines(stdout).length;
  } catch {
    return null;
  }
}
