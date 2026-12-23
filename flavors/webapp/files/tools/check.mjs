// The webapp flavor's composed check: the carried Node gate
// (tools/gate/check.mjs, composed as the first leg, never
// copied into the flavor), typecheck + build, format, the
// no-any rule, the surface checks, the kit legs, and the
// tests. The legs live in tools/check/, one module per leg
// family; this file is the composition only: the parse
// guard, the leg wiring in order, the aggregate verdict,
// and the self-test dispatch. Aggregate-then-verdict: every
// leg runs and reports; the verdict falls at the end.
// Run from the repo root:  node tools/check.mjs  (or: pnpm check)
// Self-test:  node tools/check.mjs --self-test
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FORMAT_EXCLUDED_TREES, FORMAT_TARGETS } from "./check-data.mjs";
import { kitLegs } from "./check/kit.mjs";
import { noAny } from "./check/no-any.mjs";
import { parseGuard } from "./check/parse-guard.mjs";
import { run } from "./check/run.mjs";
import { selfTest } from "./check/self-test.mjs";
import { surfaceChecks } from "./check/surface.mjs";

const here = dirname(fileURLToPath(import.meta.url));

if (process.argv.includes("--self-test")) {
  if (parseGuard(here) > 0) {
    process.exit(1);
  }
  selfTest();
} else {
  if (parseGuard(here) > 0) {
    console.error("==> webapp check FAILED at the parse guard — no leg ran");
    process.exit(1);
  }
  const root = process.cwd();
  const legs = [];
  legs.push([
    "node gate (tools/gate/check.mjs)",
    run("node gate (tools/gate/check.mjs)", "node", [
      join(root, "tools", "gate", "check.mjs"),
    ]),
  ]);
  legs.push([
    "typecheck + build (tsc -b)",
    run("typecheck + build (tsc -b)", "pnpm", ["exec", "tsc", "-b"]),
  ]);
  legs.push([
    "format check (prettier)",
    run("format check (prettier)", "pnpm", [
      "exec",
      "prettier",
      "--check",
      ...FORMAT_TARGETS,
      ...FORMAT_EXCLUDED_TREES.map((tree) => `!${tree}/**`),
    ]),
  ]);
  legs.push(["no-any rule", noAny()]);
  legs.push(["surface checks", surfaceChecks(root)]);
  legs.push(...kitLegs(root));
  legs.push([
    "unit + smoke tests (node --test)",
    run("unit + smoke tests (node --test)", "node", [
      "--test",
      "apps/web/dist/server.test.js",
    ]),
  ]);
  const failed = legs.filter(([, code]) => code !== 0);
  if (failed.length > 0) {
    console.error(
      `==> webapp check FAILED: ${failed.map(([label]) => label).join("; ")}`,
    );
    process.exit(1);
  }
  console.log(`==> webapp check passed (all ${legs.length} legs)`);
}
