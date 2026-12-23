// Pre-flight parse guard: `node --check` over the composed
// check's own files, resolved beside check.mjs, never from
// the caller's cwd. The guard fails before any leg: a file
// that does not parse is a leg that silently never ran.
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const GUARDED_FILES = [
  "check.mjs",
  "check-data.mjs",
  "e2e-shard.mjs",
  "check/run.mjs",
  "check/parse-guard.mjs",
  "check/no-any.mjs",
  "check/walk.mjs",
  "check/raw-elements.mjs",
  "check/css.mjs",
  "check/value-slots.mjs",
  "check/dead-classes.mjs",
  "check/surface.mjs",
  "check/kit.mjs",
  "check/self-test.mjs",
];

export function parseGuard(here) {
  console.log("==> parse guard (node --check over the check's own modules)");
  let failures = 0;
  for (const name of GUARDED_FILES) {
    const result = spawnSync("node", ["--check", join(here, name)], {
      encoding: "utf8",
    });
    if (result.status !== 0) {
      failures += 1;
      console.error(`    ${name}: does not parse — its legs would never run`);
      console.error(result.stderr ?? "");
    }
  }
  if (failures === 0) {
    console.log("==> parse guard clean");
  }
  return failures;
}
