// Kit legs: a project carrying the seeded kit at
// packages/ui-kit is gated on the kit's declared shape,
// read served-by (its generator, its gate, its package
// scripts). Absent kit, no legs.
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { run } from "./run.mjs";

function kitByteIdentity(kitRoot) {
  console.log("==> kit: token regeneration byte-identity");
  const staging = mkdtempSync(join(tmpdir(), "webapp-check-kit-"));
  try {
    const staged = join(staging, "ui-kit");
    cpSync(kitRoot, staged, {
      recursive: true,
      filter: (src) => {
        const rel = relative(kitRoot, src);
        return !rel
          .split(/[\\/]/)
          .some((part) => part === "node_modules" || part === "dist");
      },
    });
    const gen = spawnSync("node", [join(staged, "tools", "gen-tokens.mjs")], {
      encoding: "utf8",
    });
    if (gen.status !== 0) {
      console.error(
        `    the kit generator failed in a staged copy:\n${gen.stderr ?? ""}`,
      );
      return 1;
    }
    const realThemes = join(kitRoot, "themes");
    const stagedThemes = join(staged, "themes");
    const names = readdirSync(realThemes).sort();
    const stagedNames = readdirSync(stagedThemes).sort();
    if (JSON.stringify(names) !== JSON.stringify(stagedNames)) {
      console.error(
        `    regenerated theme set differs: checked in [${names.join(", ")}], regenerated [${stagedNames.join(", ")}]`,
      );
      return 1;
    }
    for (const name of names) {
      const checkedIn = readFileSync(join(realThemes, name));
      const regenerated = readFileSync(join(stagedThemes, name));
      if (!checkedIn.equals(regenerated)) {
        console.error(
          `    themes/${name} differs from a fresh regeneration — the checked-in themes are stale; regenerate with the kit's gen-tokens and land the result`,
        );
        return 1;
      }
    }
    console.log("==> kit themes regenerate byte-identically");
    return 0;
  } finally {
    rmSync(staging, { recursive: true, force: true });
  }
}

export function kitLegs(root) {
  const kitRoot = join(root, "packages", "ui-kit");
  if (!existsSync(join(kitRoot, "tools", "verify-contrast.mjs"))) {
    return [];
  }
  const legs = [];
  legs.push([
    "kit: token regeneration byte-identity",
    kitByteIdentity(kitRoot),
  ]);
  legs.push([
    "kit: contrast gate",
    run("kit: contrast gate (verify-contrast)", "node", [
      join(kitRoot, "tools", "verify-contrast.mjs"),
    ]),
  ]);
  const pkg = JSON.parse(readFileSync(join(kitRoot, "package.json"), "utf8"));
  if (pkg.scripts && typeof pkg.scripts.typecheck === "string") {
    legs.push([
      "kit: typecheck",
      run(`kit: typecheck (served by ${pkg.name}'s own script)`, "pnpm", [
        "--filter",
        pkg.name,
        "run",
        "typecheck",
      ]),
    ]);
  }
  return legs;
}
