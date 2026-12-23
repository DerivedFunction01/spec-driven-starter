/**
 * Scanner: asset-detail
 * Rule: ASSET-DETAIL
 *
 * Mechanism: a measured asset must carry the detail its declared
 * class promises, must declare the basis it stands on, and must not
 * be a primitive wearing an asset's name. The scanner measures
 * Wavefront OBJ assets (the text mesh form a stdlib parser can
 * measure exactly): vertex, face, and group counts, byte size,
 * bounding-box ratios, and `# key: value` header metadata.
 *
 *   - Stub ban: an asset of 8 vertices and at most 12 faces is a
 *     bare box primitive; it fails closed at every class and level.
 *   - Class floors: the target's data declares classes — a name, a
 *     path pattern, and floors {minVertices, minFaces, minGroups,
 *     minBytes}. An asset below its class floor fails. Floors are
 *     determinations and live in data, never in this module.
 *   - Basis honesty: an asset declares its basis in its header
 *     (default key `basis`) from a declared vocabulary (default:
 *     proxy, held, documented, nominal, unverified). A missing
 *     basis is a notice; an unrecognized one is an error.
 *   - Template collapse: two assets of distinct identity (file name
 *     with iteration/version suffixes stripped) sharing an identical
 *     topology fingerprint or signature are one template wearing
 *     several names, and fail.
 *
 * Data (target-supplied, tools/gate/data/asset-detail.json):
 *   { "assetRoots": ["."], "extensions": [".obj"], "exempt": [],
 *     "classes": [{ "name": "...", "match": "regex on the path",
 *       "floors": { "minVertices": 0, "minFaces": 0,
 *                   "minGroups": 0, "minBytes": 0 } }],
 *     "basisKey": "basis",
 *     "basisValues": ["proxy", "held", "documented", "nominal",
 *                     "unverified"],
 *     "lodScales": { "2": 0.55, "3": 0.35 } }
 * An asset's level is read from a `lod[-_]?N` path marker or the
 * header's lod value; scales apply only when lodScales is declared.
 * Exempt paths are stated in data (drill fixtures are the standing
 * example: they exist to be convicted by their own drills).
 *
 * Adaptation (from the tracker gate's asset-detail-gate):
 * Keeps: OBJ measurement, the bare-cube ban, per-class quantitative
 * floors with level scaling, the basis vocabulary check, and the
 * fingerprint/topology template-collapse census.
 * Drops, each because it is the tracker's domain, not a mechanism:
 * the filename-keyword classifier (its vehicle/equipment/tool
 * vocabulary and model names) — classes are declared in data and
 * matched by path pattern instead; the hardcoded floor table —
 * floors are determinations, and the census records the tracker's
 * set and the asset_modeling_qa skill's set already disagreeing,
 * which is exactly why no floor ships in code; the named-asset
 * contract checks (one model's wheel count, one trailer family's
 * cab rule) and the named-part ban — single-programme asset
 * contracts; the pack discovery and external manifest indexing —
 * the collection layout is the target's; and the built-output
 * mirror check — mirror freshness is the release-freshness
 * mechanism's ground, not this leg's.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  relPath,
  runScannerCli,
  sha256Hex,
  walkFiles,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "asset-detail", rule: "ASSET-DETAIL" };

const DEFAULTS = {
  assetRoots: ["."],
  extensions: [".obj"],
  exempt: [],
  classes: [],
  basisKey: "basis",
  basisValues: ["proxy", "held", "documented", "nominal", "unverified"],
  lodScales: null,
};

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "asset-detail.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, badData: parsed.error };
  return { data: { ...DEFAULTS, ...parsed.data }, badData: null };
}

function measureObj(full) {
  const raw = fs.readFileSync(full);
  const text = raw.toString("utf8");
  let vertices = 0;
  let faces = 0;
  const groups = new Set();
  const headerMeta = {};
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    if (s.startsWith("#")) {
      const kv = s.slice(1).match(/^\s*([a-zA-Z0-9_-]+)\s*:\s*(.+?)\s*$/);
      if (kv) headerMeta[kv[1].toLowerCase()] = kv[2].replace(/^["']|["']$/g, "").trim();
      continue;
    }
    if (s.startsWith("v ")) vertices += 1;
    else if (s.startsWith("f ")) faces += 1;
    else if (s.startsWith("g ") || s.startsWith("o ")) {
      const name = s.slice(2).trim();
      if (name) groups.add(name);
    }
  }
  const groupCount = groups.size > 0 ? groups.size : faces > 0 ? 1 : 0;
  // Bounding ratios need the vertex coordinates; a second pass over
  // the vertex lines only.
  let min = [Infinity, Infinity, Infinity];
  let max = [-Infinity, -Infinity, -Infinity];
  for (const line of text.split(/\r?\n/)) {
    const s = line.trim();
    if (!s.startsWith("v ")) continue;
    const parts = s.split(/\s+/);
    if (parts.length < 4) continue;
    const xyz = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
    if (!xyz.every(Number.isFinite)) continue;
    for (let i = 0; i < 3; i += 1) {
      if (xyz[i] < min[i]) min[i] = xyz[i];
      if (xyz[i] > max[i]) max[i] = xyz[i];
    }
  }
  const dims = [0, 1, 2].map((i) => (vertices > 0 ? max[i] - min[i] : 0)).sort((a, b) => b - a);
  const maxDim = dims[0] > 0 ? dims[0] : 1;
  const ratios = dims.map((d) => Number((d / maxDim).toFixed(2)));
  return {
    vertices,
    faces,
    groups: groupCount,
    bytes: raw.length,
    ratios,
    headerMeta,
    sha256: sha256Hex(raw),
  };
}

function classifyLod(rel, headerMeta) {
  const m = rel.toLowerCase().match(/lod[-_]?([0-3])/) || (headerMeta.lod || "").match(/^([0-3])$/);
  return m ? Number(m[1]) : 0;
}

function typeKey(rel) {
  const fn = path.basename(rel).replace(/\.[^.]+$/, "").toLowerCase();
  return fn.replace(/_iter-\d+$/i, "").replace(/-v\d+$/i, "");
}

export function scan(root) {
  const { data, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(makeFinding({
      rule: META.rule,
      path: "tools/gate/data/asset-detail.json",
      severity: "error",
      category: "invalid-data",
      detail: `data file does not parse: ${badData}`,
    }));
    return formatResult({ name: META.name, population: { assets: 0, classed: 0, fingerprints: 0 }, findings });
  }
  const classMatchers = data.classes.map((c) => ({ ...c, re: new RegExp(c.match, "i") }));
  const files = [];
  for (const r of data.assetRoots) {
    for (const f of walkFiles(path.join(root, r), data.extensions)) {
      const rel = relPath(root, f);
      if (data.exempt.some((e) => rel === e || rel.startsWith(e.endsWith("/") ? e : `${e}/`))) continue;
      files.push({ full: f, rel });
    }
  }
  let classed = 0;
  const fpBuckets = new Map();
  const topoBuckets = new Map();
  const push = (map, key, item) => {
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(item);
  };
  for (const { full, rel } of files) {
    const st = measureObj(full);
    const lod = classifyLod(rel, st.headerMeta);
    // Stub ban, at every class and level.
    if (st.vertices === 8 && st.faces <= 12) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "stub-primitive",
        detail: `bare primitive placeholder (${st.vertices}v/${st.faces}f/${st.groups}g, ${st.bytes}B) is not an asset`,
      }));
    } else {
      const cls = classMatchers.find((c) => c.re.test(rel));
      if (cls) {
        classed += 1;
        const scale = data.lodScales && lod >= 2 ? (data.lodScales[String(lod)] ?? 1) : 1;
        const fl = cls.floors || {};
        const reasons = [];
        const minV = Math.max(24, Math.floor((fl.minVertices || 0) * scale));
        const minF = Math.max(20, Math.floor((fl.minFaces || 0) * scale));
        const minG = fl.minGroups || 0;
        const minB = Math.max(0, Math.floor((fl.minBytes || 0) * scale));
        if (fl.minVertices && st.vertices < minV) reasons.push(`v=${st.vertices}<${minV}`);
        if (fl.minFaces && st.faces < minF) reasons.push(`f=${st.faces}<${minF}`);
        if (fl.minGroups && st.groups < minG) reasons.push(`g=${st.groups}<${minG}`);
        if (fl.minBytes && st.bytes < minB) reasons.push(`bytes=${st.bytes}<${minB}`);
        if (reasons.length > 0) {
          findings.push(makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "below-floor",
            detail: `below ${cls.name} LOD${lod} floor: ${reasons.join(", ")}`,
          }));
        }
      }
    }
    // Basis honesty.
    const rawBasis = (st.headerMeta[data.basisKey] || "").toLowerCase().split(/[|,;\s]+/)[0].trim();
    if (!rawBasis) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "notice",
        category: "missing-basis",
        detail: `no ${data.basisKey} declared in the asset header`,
      }));
    } else if (!data.basisValues.includes(rawBasis)) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "invalid-basis",
        detail: `unrecognized basis value: "${rawBasis}"`,
      }));
    }
    const item = { path: rel, typeKey: typeKey(rel) };
    push(fpBuckets, `${st.vertices}v:${st.faces}f:${st.groups}g:${st.ratios.join("x")}`, item);
    push(topoBuckets, `${st.vertices}v:${st.faces}f:${st.groups}g`, item);
  }
  for (const [key, items] of [...fpBuckets.entries(), ...topoBuckets.entries()]) {
    if (items.length < 2) continue;
    const distinct = [...new Set(items.map((x) => x.typeKey))];
    if (distinct.length > 1) {
      findings.push(makeFinding({
        rule: META.rule,
        path: items[0].path,
        severity: "error",
        category: "template-collapse",
        detail: `${items.length} assets across ${distinct.length} distinct identities share identical topology ${key}: ${distinct.slice(0, 6).join(", ")}`,
      }));
    }
  }
  return formatResult({
    name: META.name,
    population: { assets: files.length, classed, fingerprints: fpBuckets.size },
    findings,
  });
}

function gridObj(n, basis) {
  // An n x n subdivided plane: (n+1)^2 vertices, 2n^2 faces, 1 group.
  const lines = [`# basis: ${basis}`, "g surface"];
  for (let y = 0; y <= n; y += 1) {
    for (let x = 0; x <= n; x += 1) lines.push(`v ${x} ${y} 0`);
  }
  const idx = (x, y) => y * (n + 1) + x + 1;
  for (let y = 0; y < n; y += 1) {
    for (let x = 0; x < n; x += 1) {
      lines.push(`f ${idx(x, y)} ${idx(x + 1, y)} ${idx(x, y + 1)}`);
      lines.push(`f ${idx(x + 1, y)} ${idx(x + 1, y + 1)} ${idx(x, y + 1)}`);
    }
  }
  return lines.join("\n") + "\n";
}

const CUBE_OBJ = [
  "# basis: proxy",
  "g cube",
  "v 0 0 0", "v 1 0 0", "v 1 1 0", "v 0 1 0",
  "v 0 0 1", "v 1 0 1", "v 1 1 1", "v 0 1 1",
  "f 1 2 3 4", "f 5 6 7 8", "f 1 2 6 5",
  "f 2 3 7 6", "f 3 4 8 7", "f 4 1 5 8",
  "",
].join("\n");

export function selfTest() {
  return withTempDir("gate_assetdetail_", (dir) => {
    writeFile(dir, "tools/gate/data/asset-detail.json", JSON.stringify({
      classes: [{ name: "panel", match: "panel", floors: { minVertices: 50, minFaces: 100, minGroups: 1, minBytes: 500 } }],
    }));
    writeFile(dir, "assets/panel-a.obj", gridObj(8, "documented"));
    assert.equal(scan(dir).verdict, "PASS");
    // A bare cube convicts under the stub ban.
    writeFile(dir, "assets/cube.obj", CUBE_OBJ);
    assert.equal(scan(dir).verdict, "FAIL");
    // An under-floor asset convicts.
    fs.rmSync(path.join(dir, "assets/cube.obj"));
    writeFile(dir, "assets/panel-b.obj", gridObj(2, "documented"));
    assert.equal(scan(dir).verdict, "FAIL");
    // Two identities sharing one topology convict as a template.
    fs.rmSync(path.join(dir, "assets/panel-b.obj"));
    writeFile(dir, "assets/other-a.obj", gridObj(8, "documented"));
    assert.equal(scan(dir).verdict, "FAIL");
    // An unrecognized basis convicts; a missing one only notices.
    fs.rmSync(path.join(dir, "assets/other-a.obj"));
    writeFile(dir, "assets/panel-a.obj", gridObj(8, "invented"));
    assert.equal(scan(dir).verdict, "FAIL");
    writeFile(dir, "assets/panel-a.obj", gridObj(8, "documented").replace("# basis: documented\n", ""));
    const noticed = scan(dir);
    assert.equal(noticed.verdict, "PASS");
    assert.equal(noticed.notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
