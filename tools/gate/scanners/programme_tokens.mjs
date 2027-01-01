// Scanner: programme_tokens. Provisioned programme
// contract tokens matched exactly over tracked text;
// full mechanism in tools/gate/scanners.md.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formatResult, makeFinding, runScannerCli, withTempDir, writeFile } from "../common.mjs";
import { readLinesStrict, relPosix } from "../population.mjs";
import { parseLiterals, scannedFiles } from "./portability.mjs";

const TOKENS_ENV_VAR = "STARTER_PROGRAMME_TOKENS_FILE";
const DEFAULT_TOKENS_PATH = "var/config/programme-tokens.txt";

function resolveTokens(root) {
  const raw = process.env[TOKENS_ENV_VAR];
  if (raw) return { file: raw, fromEnv: true };
  const dflt = path.join(root, DEFAULT_TOKENS_PATH);
  if (fs.existsSync(dflt)) return { file: dflt, fromEnv: false };
  return { file: null, fromEnv: false };
}

function loadTokens(root) {
  const { file } = resolveTokens(root);
  if (file === null) return [];
  let lines;
  try {
    lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  } catch {
    return [];
  }
  return parseLiterals(lines);
}

// Exact containment: a contract token is a specific
// string, matched as provisioned, never case-folded.
function lineMatches(line, tokens) {
  return tokens.some((tok) => line.includes(tok));
}

export function scan(root) {
  const tokens = loadTokens(root);
  const files = scannedFiles(root);
  if (tokens.length === 0) {
    return formatResult({
      name: "programme_tokens",
      population: { files: files.length, tokens: 0 },
      findings: [],
    });
  }
  const { file } = resolveTokens(root);
  let tokensReal = null;
  if (file !== null) {
    try {
      tokensReal = fs.realpathSync(file);
    } catch {
      tokensReal = null;
    }
  }
  const findings = [];
  for (const p of files) {
    if (tokensReal !== null) {
      try {
        if (fs.realpathSync(p) === tokensReal) continue;
      } catch {
        /* the inventory itself is never scanned */
      }
    }
    const lines = readLinesStrict(p);
    if (lines === null) continue;
    lines.forEach((line, idx) => {
      if (lineMatches(line, tokens)) {
        // NEVER include the token or the line content here.
        findings.push(
          makeFinding({
            rule: "programme_tokens/contract",
            path: relPosix(root, p),
            line: idx + 1,
            detail: "programme contract token present (content withheld)",
          }),
        );
      }
    });
  }
  return formatResult({
    name: "programme_tokens",
    population: { files: files.length, tokens: tokens.length },
    findings,
  });
}

const TOKEN = "ZXQWV_WATCHER_";

function selfTest() {
  let ok = true;
  const expect = (cond, label) => {
    if (!cond) {
      ok = false;
      console.log(`  self-test miss: ${label}`);
    }
  };
  const saved = process.env[TOKENS_ENV_VAR];
  const restore = () => {
    if (saved === undefined) delete process.env[TOKENS_ENV_VAR];
    else process.env[TOKENS_ENV_VAR] = saved;
  };
  try {
    delete process.env[TOKENS_ENV_VAR];
    withTempDir("programme-tokens-", (dir) => {
      writeFile(dir, "note.md", "plain text\n");
      expect(scan(dir).verdict === "PASS", "unprovisioned reports nothing");
    });
    withTempDir("programme-tokens-", (dir) => {
      writeFile(dir, "tokens.txt", TOKEN + "\n");
      writeFile(dir, "note.md", `home is ${TOKEN}STATE\n`);
      process.env[TOKENS_ENV_VAR] = path.join(dir, "tokens.txt");
      const res = scan(dir);
      const errors = res.findings.filter((f) => f.severity === "error");
      expect(errors.length === 1 && errors[0].path === "note.md", "env token errors");
      expect(
        res.findings.every((f) => !JSON.stringify(f).includes(TOKEN)),
        "findings never print the token",
      );
    });
    withTempDir("programme-tokens-", (dir) => {
      writeFile(dir, "tokens.txt", TOKEN + "\n");
      writeFile(dir, "note.md", `home is ${TOKEN.toLowerCase()}state\n`);
      process.env[TOKENS_ENV_VAR] = path.join(dir, "tokens.txt");
      expect(scan(dir).verdict === "PASS", "case variant is not the contract");
    });
    withTempDir("programme-tokens-", (dir) => {
      writeFile(dir, "tokens.txt", TOKEN + "\n");
      process.env[TOKENS_ENV_VAR] = path.join(dir, "tokens.txt");
      expect(scan(dir).verdict === "PASS", "the inventory itself is never scanned");
    });
    withTempDir("programme-tokens-", (dir) => {
      delete process.env[TOKENS_ENV_VAR];
      writeFile(dir, "var/config/programme-tokens.txt", TOKEN + "\n");
      writeFile(dir, "note.md", `home is ${TOKEN}STATE\n`);
      expect(scan(dir).errors === 1, "default path provisions");
    });
  } finally {
    restore();
  }
  return ok;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  runScannerCli({ name: "programme_tokens" }, scan, selfTest);
}
