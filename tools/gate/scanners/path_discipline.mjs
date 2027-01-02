// Scanner: path_discipline. Path derivation has one
// spine; climbs and hardcoded roots outside it are
// findings. Full mechanism in tools/gate/scanners.md.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import {
  pySplitLines,
  readTextStrict,
  relPosix,
  walkFilesPy,
  walkTracked,
} from "../population.mjs";

const EXCLUDED_PATH = "backend/foundation/scanners/structure/path_discipline.py";
const EXCLUDED_PREFIX = "tests/scanners/structure/test_scanner_path_discipline";
const TEST_PREFIX = "tests/";

const CLIMB_PARENTS = /__file__[^\n]*\.parents\[\s*[1-9]/;
const CLIMB_PARENT_CHAIN = /__file__[^\n]*\.parent\.parent/;
const DIRNAME = /dirname\s*\(/g;
const JOIN_SEGMENT = /["']\.\.["']/;
const CWD_ROOT = /os\.getcwd\(\)|Path\.cwd\(\)/;
const HARDCODED_ROOT = /["']\/home\//;
const PATH_ASSIGN = /^\s*(?:export\s+)?PATH\s*=\s*("[^"]*"|'[^']*'|\S+)/;

const PATHS_MODULE_NAMES = ["paths.py", "paths.sh"];

// Declared derivations, in the Python form's declaration
// data: {path, kind}. A declared finding prints as a
// notice with its kind and never fails the gate.

// A "skill:" path matches wherever a "skills" segment
// anchors its tail, flat or under one group segment:
// one declaration covers every layout the skill lands in.
export const EXCEPTIONS = [
  {
    path: "backend/foundation/settings.py",
    kind: "the settings seam: the starter's one root derivation until a paths spine module exists",
  },
  {
    path: "backend/foundation/checks/runner.py",
    kind: "the gate harness's own repo-root derivation",
  },
  {
    path: "backend/foundation/scanners/content/portability.py",
    kind: "the portability scanner: its home-anchor literals are pattern data, not a derivation",
  },
  {
    path: "connector/register_caller.py",
    kind: "standalone connector entry: derives its repo root before any spine is importable",
  },
  {
    path: "tools/apply_flavor.py",
    kind: "standalone flavor entry: derives its repo root before any spine is importable",
  },
  {
    path: "tools/install_skills.py",
    kind: "standalone skill-install entry: derives its repo root to import the binding loader before any spine is importable",
  },
  {
    path: "tools/render_harness.py",
    kind: "standalone harness-render entry: derives its repo root to import the binding loader before any spine is importable",
  },
  {
    path: "tools/sync_spec_files.py",
    kind: "standalone spec-sync entry: derives its repo root before any spine is importable",
  },
  {
    path: "tools/instance_check.py",
    kind: "standalone instance-check entry: derives its repo root before any spine is importable",
  },
  {
    path: "skill:ppt_design/repair_pptx.py",
    kind: "standalone skill script: derives its repo root to load the unified argv contract by location; a skill carried across repos has no spine to import",
  },
  {
    path: "core/config_loader.py",
    kind: "schema location derivation: the bundle config loader finds the repo-root bundle schema from its own module path; the schema's home is the repo root by contract",
  },
  {
    path: "core/adapters/local_io.py",
    kind: "package bootstrap: inserts the repo root on sys.path to import the top-level archive_parts module",
  },
  {
    path: "scripts/build_snapshot.py",
    kind: "standalone build entry: derives its repo root before any spine is importable",
  },
  {
    path: "scripts/publish_bucket.py",
    kind: "standalone publish entry: derives its repo root before any spine is importable",
  },
  {
    path: "tools/birth_instance.py",
    kind: "standalone birth entry: derives its repo root before any spine is importable",
  },
  {
    path: "tools/register_instance.py",
    kind: "standalone registration entry: derives its repo root before any spine is importable",
  },
  {
    path: "skill:svg_graphics/tools/compare_render.py",
    kind: "standalone skill tool: derives its skill root to locate the sibling references/themes.json; a skill carried across repos has no spine to import",
  },
  {
    path: "skill:svg_graphics/tools/compile_theme.py",
    kind: "standalone skill tool: derives its skill root to locate the sibling references/themes.json; a skill carried across repos has no spine to import",
  },
  {
    path: "skill:svg_graphics/tools/render_ladder.py",
    kind: "standalone skill tool: derives its skill root to locate the sibling references/themes.json; a skill carried across repos has no spine to import",
  },
  {
    path: "packs/common/tools/generate_fasteners.py",
    kind: "standalone pack tool: a deterministic generator locating its own pack root from its file path when no explicit root is passed; it runs from its pack home against its own pack (a downstream carrier path, declared here for the bundle this data ships in)",
  },
  {
    path: "dist-hosted/packs/common/tools/generate_fasteners.py",
    kind: "standalone pack tool: the generator's whole-pack dist-hosted mirror, byte-mirrored under the pack mirror discipline; the same self-location declaration",
  },
];

function referencesPathsModule(text) {
  return text.includes("paths.py") || text.includes("paths.sh");
}

function scanText(text) {
  const rows = [];
  const lines = pySplitLines(text);
  lines.forEach((line, i) => {
    const ctx = i > 0 ? lines[i - 1] + "\n" + line : line;
    const lineno = i + 1;
    if (referencesPathsModule(ctx)) {
      // declared spine reference: no climb row
    } else if (
      ctx.includes("__file__") &&
      (CLIMB_PARENTS.test(ctx) ||
        CLIMB_PARENT_CHAIN.test(ctx) ||
        (ctx.match(DIRNAME) || []).length >= 2 ||
        (JOIN_SEGMENT.test(line) && (ctx.includes("__file__") || ctx.includes("dirname"))))
    ) {
      rows.push([lineno, "root-climb"]);
      return;
    }
    if (CWD_ROOT.test(line)) rows.push([lineno, "cwd-root"]);
    else if (HARDCODED_ROOT.test(line)) rows.push([lineno, "hardcoded-root"]);
  });
  return rows;
}

function scanShellText(text) {
  const rows = [];
  const lines = pySplitLines(text);
  lines.forEach((line, i) => {
    const m = PATH_ASSIGN.exec(line);
    // biome-ignore lint/suspicious/noTemplateCurlyInString: the literal is the test data, not a template
    if (m && !m[1].includes("$PATH") && !m[1].includes("${PATH}")) {
      rows.push([i + 1, "hardcoded-path"]);
    }
  });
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

function errorMessage(kind) {
  if (kind === "hardcoded-path") {
    return (
      "hardcoded PATH assignment literal outside the shared " +
      "environment anchor; source the anchor (paths.sh), or " +
      "declare the file in the scanner's exception data"
    );
  }
  return (
    `${kind} derivation outside a paths module; derive it in ` +
    "the paths spine, or declare it in the scanner's exception data"
  );
}

export function scan(root, opts = {}) {
  const exceptions = opts.exceptions || EXCEPTIONS;
  const findings = [];
  const foundIn = new Map();
  const scanned = new Set();
  const record = (relpath, rows) => {
    const kind = declaredKind(relpath, exceptions);
    for (const [lineno, findingKind] of rows) {
      if (!foundIn.has(relpath)) foundIn.set(relpath, []);
      foundIn.get(relpath).push(findingKind);
      if (kind === null) {
        findings.push(
          makeFinding({
            rule: `path-discipline/${findingKind}`,
            path: relpath,
            line: lineno,
            detail: errorMessage(findingKind),
          }),
        );
      } else {
        findings.push(
          makeFinding({
            rule: `path-discipline/${findingKind}`,
            path: relpath,
            line: lineno,
            severity: "notice",
            detail: `declared derivation: ${kind}`,
          }),
        );
      }
    }
  };
  for (const p of walkFilesPy(root, [".py"])) {
    const relpath = relPosix(root, p);
    if (relpath === EXCLUDED_PATH || relpath.startsWith(EXCLUDED_PREFIX)) continue;
    if (relpath.startsWith(TEST_PREFIX)) continue;
    if (PATHS_MODULE_NAMES.includes(relpath.split("/").pop())) continue;
    scanned.add(relpath);
    const text = readTextStrict(p);
    if (text === null) continue;
    record(relpath, scanText(text));
  }
  for (const p of walkTracked(root, [".sh"])) {
    const relpath = relPosix(root, p);
    if (relpath.startsWith(TEST_PREFIX)) continue;
    if (PATHS_MODULE_NAMES.includes(relpath.split("/").pop())) continue;
    scanned.add(relpath);
    const text = readTextStrict(p);
    if (text === null) continue;
    record(relpath, scanShellText(text));
  }
  for (const decl of exceptions) {
    const covered = [...scanned].filter((relpath) => declMatches(decl, relpath));
    if (covered.length > 0 && !covered.some((relpath) => (foundIn.get(relpath) || []).length > 0)) {
      findings.push(
        makeFinding({
          rule: "path-discipline/stale-exception",
          path: decl.path,
          line: null,
          detail:
            "a declared exception no longer carries its pattern; " +
            "remove or re-argue it in the scanner's exception data",
        }),
      );
    }
  }
  return formatResult({
    name: "path_discipline",
    population: { files: scanned.size },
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
  const scanTree = (files) =>
    withTempDir("path-discipline-", (dir) => {
      for (const [rel, text] of Object.entries(files)) writeFile(dir, rel, text);
      return scan(dir);
    });
  const CLIMB = "from pathlib import Path\n\nROOT = Path(__file__).parents[2]\n";
  let res = scanTree({ "backend/services/model.py": CLIMB });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "path-discipline/root-climb",
    "parents climb",
  );
  res = scanTree({
    "backend/services/model.py":
      "from pathlib import Path\n\nHERE = Path(__file__).parent.parent\n",
  });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "path-discipline/root-climb",
    "parent chain",
  );
  res = scanTree({
    "backend/services/model.py": "from pathlib import Path\n\nHERE = Path(__file__).parent\n",
  });
  expect(res.findings.length === 0, "single parent is clean");
  res = scanTree({ "backend/services/model.py": "import os\n\nR = os.getcwd()\n" });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "path-discipline/cwd-root",
    "cwd root",
  );
  res = scanTree({ "backend/services/model.py": 'ROOT = "/h' + 'ome/example/project"\n' });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "path-discipline/hardcoded-root",
    "hardcoded home root",
  );
  res = scanTree({ "backend/foundation/paths.py": CLIMB });
  expect(res.findings.length === 0, "paths module is the spine");
  res = scanTree({
    "backend/apps/boot.py":
      "import importlib.util\n\nSPEC = importlib.util.spec_from_file_location('p', 'paths.py')\nROOT = Path(__file__).parents[2]\n",
  });
  expect(res.findings.length === 0, "bootstrap reference is clean");
  res = scanTree({
    "backend/foundation/settings.py":
      "from pathlib import Path\n\nROOT = Path(__file__).resolve().parents[2]\n",
  });
  expect(res.findings.length > 0 && res.errors === 0, "declared settings derivation is a notice");
  res = scanTree({ "backend/foundation/settings.py": "X = 1\n" });
  expect(
    res.findings.some((f) => f.rule === "path-discipline/stale-exception"),
    "stale declaration",
  );
  res = scanTree({ "docs/skills/ppt_design/repair_pptx.py": CLIMB });
  expect(
    res.findings.length > 0 && res.errors === 0,
    "skill declaration covers the flat carrier layout",
  );
  res = scanTree({ "skills/ppt_design/repair_pptx.py": CLIMB });
  expect(
    res.findings.length > 0 && res.errors === 0,
    "skill declaration covers the flat canonical layout",
  );
  res = scanTree({ "backend/ppt_design/repair_pptx.py": CLIMB });
  expect(
    res.findings.length === 1 && res.findings[0].severity === "error",
    "skill declaration needs the skills anchor",
  );
  res = scanTree({ "docs/skills/other_skill/repair_pptx.py": CLIMB });
  expect(
    res.findings.length === 1 && res.findings[0].severity === "error",
    "undeclared skill path still convicts",
  );
  res = scanTree({
    "tests/test_model.py": "from pathlib import Path\n\nROOT = Path(__file__).parents[1]\n",
  });
  expect(res.findings.length === 0, "test tree out of scope");
  res = scanTree({
    "ops/serve.sh": '#!/usr/bin/env bash\nexport PATH="/usr/local/bin:/usr/bin:/bin"\n',
  });
  expect(
    res.findings.length === 1 &&
      res.findings[0].rule === "path-discipline/hardcoded-path" &&
      res.findings[0].severity === "error",
    "hardcoded PATH literal in shell",
  );
  res = scanTree({ "ops/build.sh": "PATH=/usr/bin:/bin\nmake\n" });
  expect(
    res.findings.length === 1 && res.findings[0].rule === "path-discipline/hardcoded-path",
    "bare PATH assignment",
  );
  res = scanTree({ "ops/serve.sh": 'export PATH="$HOME/.local/bin:$PATH"\n' });
  expect(res.findings.length === 0, "PATH augmentation referencing inherited is clean");
  res = scanTree({ "ops/paths.sh": 'export PATH="/usr/local/bin:/usr/bin:/bin"\n' });
  expect(res.findings.length === 0, "paths shell anchor is clean");
  res = scanTree({ "tests/fixtures/run.sh": 'export PATH="/usr/local/bin:/usr/bin:/bin"\n' });
  expect(res.findings.length === 0, "shell under tests out of scope");
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "path_discipline" }, scan, selfTest);
}
