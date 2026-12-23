// The composed check's subprocess runner: the label prints
// first, the command inherits the terminal, and its exit
// status is the leg's verdict.
import { spawnSync } from "node:child_process";

export function run(label, command, args) {
  console.log(`==> ${label}`);
  const result = spawnSync(command, args, { stdio: "inherit" });
  return result.status ?? 1;
}
