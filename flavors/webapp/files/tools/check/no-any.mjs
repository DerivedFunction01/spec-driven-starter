// The no-any rule: TypeScript sources under apps/ and
// packages/ name their types; `any` in any of its spellings
// is a finding.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

function* tsFiles(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry !== "node_modules" && entry !== "dist") {
        yield* tsFiles(path);
      }
    } else if (entry.endsWith(".ts")) {
      yield path;
    }
  }
}

export function noAny() {
  console.log("==> no-any rule");
  const banned = /(:\s*any\b)|(\bas any\b)|(<any>)/;
  let failures = 0;
  for (const root of ["apps", "packages"]) {
    for (const file of tsFiles(root)) {
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, index) => {
          if (banned.test(line)) {
            console.error(
              `    ${file}:${index + 1}: any is banned — name the type, or use unknown and narrow it`,
            );
            failures += 1;
          }
        });
    }
  }
  if (failures > 0) {
    return 1;
  }
  return 0;
}
