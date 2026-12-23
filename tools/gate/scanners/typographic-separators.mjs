#!/usr/bin/env node
// Scanner: typographic-separators
// Rules: SEP-000 (fail-closed), SEP-001 (separator characters),
// SEP-002 (separator glyph encodings).
//
// Separation between items is structural, never a character:
// em/en dashes, middots, and bullets -- as literal characters,
// HTML entities, or JS/CSS escapes -- never serve as item
// separation in rendered text, and a spaced pipe never joins
// items in UI strings. The scan population is the target's
// rendered-text roots (directories that carry UI text), named
// in the scanner's data file when the defaults do not fit:
//
//   tools/gate/data/typographic-separators.json
//   { "roots": ["src", "public"],
//     "extensions": [".tsx", ".css", ".html"],
//     "ignoreFiles": ["src/io/userPaste.ts"],
//     "bundleDirs": ["dist-hosted"] }
//
// Defaults: roots src, app, components, ui, public, frontend,
// web, shell, surfaces, dist-hosted, plus top-level files with a
// scanned extension. bundleDirs name built-output directories
// whose files get the one exact-match exemption below.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  relPath,
  runScannerCli,
  walkFiles,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "typographic-separators", rule: "SEP-001" };

const DEFAULT_ROOTS = [
  "src",
  "app",
  "components",
  "ui",
  "public",
  "frontend",
  "web",
  "shell",
  "surfaces",
  "dist-hosted",
];
const DEFAULT_EXTENSIONS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".css",
  ".html",
  ".svg",
  ".json",
];
const DEFAULT_BUNDLE_DIRS = ["dist", "dist-hosted"];

const BANNED_CHARS = [
  { name: "em_dash", ch: "—" },
  { name: "en_dash", ch: "–" },
  { name: "middot", ch: "·" },
  { name: "bullet", ch: "•" },
];

// Escape-detection regexes are built dynamically so this
// scanner's own source never carries the literal forms.
const GLYPH_HACK_PATTERNS = [
  { name: "html_named_entity", rx: new RegExp("&(mdash|ndash|middot|bull);", "i") },
  { name: "html_decimal_entity", rx: new RegExp("&#(8212|8211|183|8226);", "i") },
  { name: "html_hex_entity", rx: new RegExp("&#x(2014|2013|00?b7|2022);", "i") },
  { name: "js_unicode_escape", rx: new RegExp("\\\\u(2014|2013|00b7|2022)\\b", "i") },
  { name: "js_unicode_brace_escape", rx: new RegExp("\\\\u\\{(2014|2013|00?b7|2022)\\}", "i") },
  { name: "js_hex_escape_middot", rx: new RegExp("\\\\x[bB]7\\b") },
  { name: "css_escape", rx: new RegExp("content\\s*:\\s*['\"][^'\"]*\\\\(2014|2013|00?b7|2022)", "i") },
  { name: "from_char_code", rx: new RegExp("fromCharCode\\([^)]*(8212|8211|183|8226|0x2014|0x2013|0x0?0b7|0x2022)", "i") },
];

// Pipe uses that are syntax, not separation: type unions,
// alternation joins, logical/bitwise operators, regex work.
const IGNORE_PIPE_PATTERNS = [
  /\.join\(\s*["']\|["']\s*\)/,
  /\|\|/,
  /\|=/,
  /new RegExp\(/,
  /\.replace\(/,
  /\.match\(/,
  /\.test\(/,
  /^\|\s*["'\w][\w\s-]*["']?;?$/,
  /\b(?:Extract|Exclude|Promise|Array|Record|Set|Map|Partial|Pick|Omit|useState|useMemo|useRef)<[^>]*\|/,
  /\bas\s+[^)>]*\|/,
  /:\s*(?:readonly\s+)?["'\\.\w<>[\]]+\s*\|\s*["'\\.\w<>[\]]+/,
  /\bconst\s+\w+\s*:\s*["'\\.\w<>[\]]+\s*\|\s*["'\\.\w<>[\]]+/,
  /\s\|\s*(?:undefined|null)\s*;?$/,
  /^\s*(?:readonly\s+)?\w+\??:\s*["'\./\w<>\[\]-]+\s*\|\s*["'\./\w<>\[\]-]+/,
];

// Exact fragment of a widely shipped framework bundle's XML
// attribute-name regex (minified React DOM): its middot escape
// is a character class, not a separator. The exemption is this
// exact string, in bundled HTML only; a partial or relocated
// copy earns no exemption.
const BUNDLE_ATTR_REGEX_SNIPPET =
  "\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040";

function loadConfig(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return { config: {}, error: null };
  const r = readJsonSafe(p);
  if (!r.ok) return { config: {}, error: r.error };
  return { config: r.data || {}, error: null };
}

function collectFiles(root, cfg) {
  const roots = Array.isArray(cfg.roots) ? cfg.roots : DEFAULT_ROOTS;
  const exts = Array.isArray(cfg.extensions) ? cfg.extensions : DEFAULT_EXTENSIONS;
  const seen = new Set();
  const files = [];
  const add = (f) => {
    if (!seen.has(f)) {
      seen.add(f);
      files.push(f);
    }
  };
  for (const sub of roots) {
    for (const f of walkFiles(path.join(root, sub), exts)) add(f);
  }
  if (fs.existsSync(root)) {
    for (const ent of fs.readdirSync(root, { withFileTypes: true })) {
      if (ent.isFile() && exts.some((e) => ent.name.endsWith(e))) {
        add(path.join(root, ent.name));
      }
    }
  }
  return files.sort();
}

function isBundleHtml(rel, cfg) {
  const bundleDirs = Array.isArray(cfg.bundleDirs)
    ? cfg.bundleDirs
    : DEFAULT_BUNDLE_DIRS;
  const first = rel.split("/")[0];
  return bundleDirs.includes(first) && rel.endsWith(".html");
}

function checkGlyphHacks(line, rel, lineNo, cfg, hits) {
  const sanitized =
    isBundleHtml(rel, cfg) && line.includes(BUNDLE_ATTR_REGEX_SNIPPET)
      ? line.split(BUNDLE_ATTR_REGEX_SNIPPET).join("BUNDLE_ATTR")
      : line;
  for (const { name, rx } of GLYPH_HACK_PATTERNS) {
    if (rx.test(sanitized)) {
      hits.push({ file: rel, line: lineNo, type: name, rule: "SEP-002", text: line.trim().slice(0, 140) });
    }
  }
}

function scanJsonValue(val, rel, cfg, hits) {
  if (typeof val === "string") {
    for (const b of BANNED_CHARS) {
      if (val.includes(b.ch)) {
        hits.push({ file: rel, line: 1, type: b.name, rule: "SEP-001", text: val.slice(0, 120) });
      }
    }
    if (val.includes(" | ")) {
      hits.push({ file: rel, line: 1, type: "pipe", rule: "SEP-001", text: val.slice(0, 120) });
    }
    checkGlyphHacks(val, rel, 1, cfg, hits);
  } else if (Array.isArray(val)) {
    for (const v of val) scanJsonValue(v, rel, cfg, hits);
  } else if (val && typeof val === "object") {
    for (const v of Object.values(val)) scanJsonValue(v, rel, cfg, hits);
  }
}

function isPipeViolation(line, s, ext, rel, ignoreFiles) {
  if (ignoreFiles.has(rel)) return false;
  if (ext === ".svg" || ext === ".html") {
    return line.includes(" | ") || />\s*\|\s*</.test(line);
  }
  if (ext === ".css") {
    return /content\s*:\s*['"][^'"]*\|/.test(line);
  }
  if (
    !line.includes(" | ") &&
    !/\s\|\{/.test(line) &&
    !/\{"\s*\|/.test(line) &&
    !/>\s*\|\s*</.test(line) &&
    !/["'`]\|\s*/.test(line) &&
    !/\s*\|["'`]/.test(line)
  ) {
    return false;
  }
  if (s.startsWith("export type ") || s.startsWith("type ") || s.startsWith("interface ")) return false;
  if (s.startsWith("declare ")) return false;
  if (/\|\|/.test(s)) {
    const cleaned = s.replace(/\|\|/g, "");
    if (!cleaned.includes(" | ") && !/>\s*\|\s*</.test(cleaned)) return false;
  }
  if (IGNORE_PIPE_PATTERNS.some((rx) => rx.test(s))) return false;
  if (/=\s*[^"'`>]*\s\|\s[^"'`<]*;/.test(s) && !/["'`]/.test(s)) return false;
  if (/^\s*(?:const|let)\s+\w+\s*:\s*/.test(line) && !/["'`][^"'`]*\|[^"'`]*["'`]/.test(line)) return false;
  if (/^\s*export\s+function\s+/.test(line) || /^\s*function\s+/.test(line)) return false;
  if (/^\s*\w+\??:\s*/.test(line) && !/["'`][^"'`]*\s\|\s[^"'`]*["'`]/.test(line)) return false;
  return true;
}

export function scan(root) {
  const { config: cfg, error: cfgError } = loadConfig(root);
  const findings = [];
  const counts = { em_dash: 0, en_dash: 0, middot: 0, bullet: 0, pipe: 0 };
  if (cfgError) {
    findings.push(makeFinding({
      rule: "SEP-000",
      path: `tools/gate/data/${META.name}.json`,
      severity: "error",
      category: "config-parse",
      detail: `data file does not parse: ${cfgError}`,
    }));
    return formatResult({ name: META.name, population: { files: 0 }, findings });
  }
  const ignoreFiles = new Set(Array.isArray(cfg.ignoreFiles) ? cfg.ignoreFiles : []);
  const hits = [];

  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    findings.push(makeFinding({
      rule: "SEP-000",
      path: String(root),
      severity: "error",
      category: "fail-closed",
      detail: "target directory does not exist",
    }));
    return formatResult({ name: META.name, population: { files: 0 }, findings });
  }

  const files = collectFiles(root, cfg);
  if (files.length === 0) {
    findings.push(makeFinding({
      rule: "SEP-000",
      path: ".",
      severity: "error",
      category: "fail-closed",
      detail: "0 files scanned under the declared rendered-text roots",
    }));
    return formatResult({ name: META.name, population: { files: 0 }, findings });
  }

  for (const file of files) {
    const rel = relPath(root, file);
    const ext = path.extname(file).toLowerCase();
    if (ext === ".json") {
      try {
        scanJsonValue(JSON.parse(fs.readFileSync(file, "utf8")), rel, cfg, hits);
      } catch {
        const rawLines = fs.readFileSync(file, "utf8").split(/\r?\n/);
        for (let i = 0; i < rawLines.length; i++) {
          for (const b of BANNED_CHARS) {
            if (rawLines[i].includes(b.ch)) {
              hits.push({ file: rel, line: i + 1, type: b.name, rule: "SEP-001", text: rawLines[i].trim().slice(0, 140) });
            }
          }
          if (rawLines[i].includes(" | ")) {
            hits.push({ file: rel, line: i + 1, type: "pipe", rule: "SEP-001", text: rawLines[i].trim().slice(0, 140) });
          }
          checkGlyphHacks(rawLines[i], rel, i + 1, cfg, hits);
        }
      }
      continue;
    }

    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    let inBlockComment = false;
    let inHtmlComment = false;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const s = line.trim();
      if (ext === ".html" || ext === ".svg") {
        if (inHtmlComment) {
          if (s.includes("-->")) inHtmlComment = false;
          continue;
        }
        if (s.startsWith("<!--")) {
          if (!s.includes("-->")) inHtmlComment = true;
          continue;
        }
      } else {
        if (inBlockComment) {
          if (s.includes("*/")) inBlockComment = false;
          continue;
        }
        if (s.startsWith("/*")) {
          if (!s.includes("*/")) inBlockComment = true;
          continue;
        }
        if (s.startsWith("//") || s.startsWith("*")) continue;
      }
      for (const b of BANNED_CHARS) {
        if (line.includes(b.ch)) {
          hits.push({ file: rel, line: i + 1, type: b.name, rule: "SEP-001", text: s.slice(0, 140) });
        }
      }
      checkGlyphHacks(line, rel, i + 1, cfg, hits);
      if (isPipeViolation(line, s, ext, rel, ignoreFiles)) {
        hits.push({ file: rel, line: i + 1, type: "pipe", rule: "SEP-001", text: s.slice(0, 140) });
      }
    }
  }

  for (const h of hits) {
    counts[h.type] = (counts[h.type] || 0) + 1;
    findings.push(makeFinding({
      rule: h.rule,
      path: h.file,
      line: h.line,
      severity: "error",
      category: h.type,
      detail: h.text,
    }));
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, ...counts },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_sep_", (td) => {
    // Fail-closed on an empty tree.
    const emptyDir = path.join(td, "empty");
    fs.mkdirSync(emptyDir, { recursive: true });
    assert.equal(scan(emptyDir).verdict, "FAIL");

    // Clean fixture passes; type unions are syntax, not separation.
    const cleanDir = path.join(td, "clean");
    writeFile(cleanDir, "src/App.tsx", "export function App() { return <div>Alpha - Beta: Gamma</div>; }\n");
    writeFile(cleanDir, "src/types.ts", "export type Mode = \"a\" | \"b\";\n");
    const cleanRes = scan(cleanDir);
    assert.equal(cleanRes.verdict, "PASS");
    assert.equal(cleanRes.population.files, 2);

    // Seeded violations across file kinds are caught by class.
    const dirtyDir = path.join(td, "dirty");
    writeFile(dirtyDir, "src/en.tsx", "export const a = \"2020–2025\";\n");
    writeFile(dirtyDir, "src/em.ts", "export const b = \"A — B\";\n");
    writeFile(dirtyDir, "src/mid.js", "export const c = \"A · B\";\n");
    writeFile(dirtyDir, "src/pipe.tsx", "export const d = () => <span>One | Two</span>;\n");
    writeFile(dirtyDir, "src/ent.html", "<p>X &ndash; Y &#8211; Z &#x2013; W</p>\n");
    writeFile(dirtyDir, "src/esc.css", ".x::before { content: \"\\2013\"; }\n");
    writeFile(dirtyDir, "src/icon.svg", "<svg><text>A | B – C</text></svg>\n");
    writeFile(dirtyDir, "src/jsesc.mjs", "export const e = \"\\u2013\";\n");
    writeFile(dirtyDir, "dist-hosted/bundle.html", "<title>Hosted – App</title>\n");
    const dirtyRes = scan(dirtyDir);
    assert.equal(dirtyRes.verdict, "FAIL");
    const cats = new Set(dirtyRes.findings.map((f) => f.category));
    for (const want of [
      "en_dash",
      "em_dash",
      "middot",
      "pipe",
      "html_named_entity",
      "html_decimal_entity",
      "html_hex_entity",
      "js_unicode_escape",
      "css_escape",
    ]) {
      assert.ok(cats.has(want), `expected category ${want}`);
    }
    assert.ok(dirtyRes.findings.some((f) => f.path.startsWith("dist-hosted/")));

    // The bundle exemption covers the exact fragment only.
    const bundleDir = path.join(td, "bundle");
    writeFile(bundleDir, "dist-hosted/bundle.html", `<script>const xmlAttr = /${BUNDLE_ATTR_REGEX_SNIPPET}/;</script>\n`);
    assert.equal(scan(bundleDir).verdict, "PASS");
    const colocDir = path.join(td, "coloc");
    writeFile(colocDir, "dist-hosted/bundle.html", `<script>const xmlAttr = /${BUNDLE_ATTR_REGEX_SNIPPET}/; const label = "A \\u00B7 B";</script>\n`);
    const colocRes = scan(colocDir);
    assert.equal(colocRes.verdict, "FAIL");
    assert.ok(colocRes.findings.some((f) => f.rule === "SEP-002"));
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
