// Scanner: reference-resolution (rule REFERENCE-RESOLUTION).
// Convicts an anchor named on a declared referencing surface
// that no document in the declared doc population carries;
// full mechanism in tools/gate/scanners.md.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  readTextSafe,
  relPath,
  runScannerCli,
  walkFiles,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "reference-resolution", rule: "REFERENCE-RESOLUTION" };

const DEFAULTS = {
  surface_files: [],
  surface_roots: [],
  surface_extensions: [".json", ".md", ".txt"],
  doc_roots: ["docs"],
  doc_extensions: [".md", ".txt"],
  anchor_pattern: "\\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\\b",
  anchor_names: [],
  ignore: [],
  verb_surfaces: [],
  value_parity: [],
};

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "reference-resolution.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, badData: null, declared: false };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, badData: parsed.error, declared: true };
  return { data: { ...DEFAULTS, ...parsed.data }, badData: null, declared: true };
}

export function scan(root) {
  const { data, badData, declared } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: "tools/gate/data/reference-resolution.json",
        severity: "error",
        category: "invalid-data",
        detail: `data file does not parse: ${badData}`,
      }),
    );
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  const surfaceFiles = [
    ...data.surface_files.map((f) => path.join(root, f)),
    ...data.surface_roots.flatMap((r) => walkFiles(path.join(root, r), data.surface_extensions)),
  ];
  if (declared && surfaceFiles.length === 0) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: "tools/gate/data/reference-resolution.json",
        severity: "error",
        category: "fail-closed",
        detail: "declared referencing surface holds no files",
      }),
    );
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  const docFiles = data.doc_roots.flatMap((r) =>
    walkFiles(path.join(root, r), data.doc_extensions),
  );
  let docText = "";
  for (const full of docFiles) {
    const text = readTextSafe(full);
    if (text === null) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "unreadable-skipped",
          detail: "file could not be read; skipped",
        }),
      );
      continue;
    }
    docText += `\n${text}`;
  }
  const ignored = new Set(data.ignore);
  const anchors = new Map();
  const re = new RegExp(data.anchor_pattern, "g");
  let lines = 0;
  for (const full of surfaceFiles) {
    const text = readTextSafe(full);
    if (text === null) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "unreadable-skipped",
          detail: "file could not be read; skipped",
        }),
      );
      continue;
    }
    const fileLines = text.split(/\r?\n/);
    for (let i = 0; i < fileLines.length; i += 1) {
      lines += 1;
      const found = new Set(fileLines[i].match(re) || []);
      for (const name of data.anchor_names) {
        if (fileLines[i].includes(name)) found.add(name);
      }
      for (const anchor of found) {
        if (ignored.has(anchor) || anchors.has(anchor)) continue;
        anchors.set(anchor, { path: relPath(root, full), line: i + 1 });
      }
    }
  }
  for (const [anchor, site] of anchors) {
    if (!docText.includes(anchor)) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: site.path,
          line: site.line,
          severity: "error",
          category: "dangling-anchor",
          detail: `anchor "${anchor}" is named on the referencing surface and carried by no document in the declared doc population`,
        }),
      );
    }
  }
  for (const surface of data.verb_surfaces) {
    const toolFull = path.join(root, surface.tool);
    const toolText = readTextSafe(toolFull);
    if (toolText === null) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: surface.tool,
          severity: "error",
          category: "fail-closed",
          detail: "declared verb-surface tool could not be read",
        }),
      );
      continue;
    }
    const defined = new Set();
    const verbRe = new RegExp(surface.verb_pattern, "g");
    let vm;
    while ((vm = verbRe.exec(toolText)) !== null) defined.add(vm[1]);
    const mandateRe = new RegExp(surface.mandate_pattern, "g");
    const mandateFiles = [
      ...(surface.files || []).map((f) => path.join(root, f)),
      ...(surface.roots || []).flatMap((r) =>
        walkFiles(path.join(root, r), data.surface_extensions),
      ),
    ];
    for (const full of mandateFiles) {
      const text = readTextSafe(full);
      if (text === null) continue;
      const fileLines = text.split(/\r?\n/);
      for (let i = 0; i < fileLines.length; i += 1) {
        mandateRe.lastIndex = 0;
        let mm;
        while ((mm = mandateRe.exec(fileLines[i])) !== null) {
          if (!defined.has(mm[1])) {
            findings.push(
              makeFinding({
                rule: META.rule,
                path: relPath(root, full),
                line: i + 1,
                severity: "error",
                category: "unresolved-verb",
                detail: `verb "${mm[1]}" is mandated for ${surface.tool}, whose source defines no such verb`,
              }),
            );
          }
        }
      }
    }
  }
  for (const parity of data.value_parity) {
    const regFull = path.join(root, parity.register);
    const regText = readTextSafe(regFull);
    if (regText === null) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: parity.register,
          severity: "error",
          category: "fail-closed",
          detail: "declared parity register could not be read",
        }),
      );
      continue;
    }
    const populated = new Set();
    const rows = regText.trim().startsWith("[")
      ? JSON.parse(regText)
      : regText
          .split(/\r?\n/)
          .filter((l) => l.trim())
          .map((l) => JSON.parse(l));
    for (const row of rows) {
      const v = row[parity.field];
      if (v !== undefined && v !== null && v !== "") populated.add(String(v));
    }
    const valueRe = new RegExp(parity.pattern, "g");
    const parityFiles = [
      ...(parity.files || []).map((f) => path.join(root, f)),
      ...(parity.roots || []).flatMap((r) =>
        walkFiles(path.join(root, r), data.surface_extensions),
      ),
    ];
    for (const full of parityFiles) {
      const text = readTextSafe(full);
      if (text === null) continue;
      const fileLines = text.split(/\r?\n/);
      const seen = new Set();
      for (let i = 0; i < fileLines.length; i += 1) {
        valueRe.lastIndex = 0;
        let mm;
        while ((mm = valueRe.exec(fileLines[i])) !== null) {
          if (seen.has(mm[1])) continue;
          seen.add(mm[1]);
          if (!populated.has(mm[1])) {
            findings.push(
              makeFinding({
                rule: META.rule,
                path: relPath(root, full),
                line: i + 1,
                severity: "error",
                category: "unmatched-value",
                detail: `value "${mm[1]}" is named on the dispatch surface and matches no row of ${parity.register} under field "${parity.field}"`,
              }),
            );
          }
        }
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: surfaceFiles.length, lines },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_refres_", (dir) => {
    writeFile(dir, "docs/spec.md", "The producer runs under PRODUCER_STARVED rules.\n");
    writeFile(dir, "payload.json", JSON.stringify({ a: "PRODUCER_STARVED", b: "invoke_subagent" }));
    writeFile(
      dir,
      "tools/gate/data/reference-resolution.json",
      JSON.stringify({
        surface_files: ["payload.json"],
        anchor_names: ["invoke_subagent"],
      }),
    );
    const res = scan(dir);
    assert.equal(res.errors, 1);
    assert.equal(res.verdict, "FAIL");
    writeFile(dir, "docs/spec.md", "PRODUCER_STARVED and invoke_subagent both stand here.\n");
    assert.equal(scan(dir).verdict, "PASS");
    // Verb parity: a mandated verb the tool's source does not
    // define is convicted; a defined one resolves.
    writeFile(dir, "tools/ledger.py", 'p.add_parser("append")\np.add_parser("status")\n');
    writeFile(dir, "payload.json", JSON.stringify({ run: "ledger.py ready --owner x" }));
    writeFile(
      dir,
      "tools/gate/data/reference-resolution.json",
      JSON.stringify({
        surface_files: ["payload.json"],
        verb_surfaces: [
          {
            tool: "tools/ledger.py",
            files: ["payload.json"],
            mandate_pattern: "ledger\\.py (\\w+)",
            verb_pattern: 'add_parser\\("(\\w+)"',
          },
        ],
      }),
    );
    const vres = scan(dir);
    assert.equal(vres.errors, 1);
    assert.equal(vres.verdict, "FAIL");
    writeFile(dir, "payload.json", JSON.stringify({ run: "ledger.py status" }));
    assert.equal(scan(dir).verdict, "PASS");
    // Value parity: a filter value matching no register row is
    // convicted; a populated value resolves.
    writeFile(
      dir,
      "ledger.jsonl",
      '{"finding_class": "drift"}\n{"finding_class": "form_mismatch"}\n',
    );
    writeFile(dir, "payload.json", JSON.stringify({ priority: ["drift", "failing_invariant"] }));
    writeFile(
      dir,
      "tools/gate/data/reference-resolution.json",
      JSON.stringify({
        surface_files: ["payload.json"],
        value_parity: [
          {
            files: ["payload.json"],
            pattern: '"(failing_invariant|open_seam|drift|form_mismatch)"',
            register: "ledger.jsonl",
            field: "finding_class",
          },
        ],
      }),
    );
    const pres = scan(dir);
    assert.equal(pres.errors, 1);
    assert.equal(pres.verdict, "FAIL");
    writeFile(dir, "payload.json", JSON.stringify({ priority: ["drift"] }));
    assert.equal(scan(dir).verdict, "PASS");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
