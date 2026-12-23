// Dead classes: a class referenced in a surface but defined
// in no stylesheet is a finding, unless the allowlist names
// its non-CSS consumer; entries gone stale are findings too.
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { cssBlocks } from "./css.mjs";
import { lineOf, stylesheetFiles, surfaceFiles } from "./walk.mjs";

function definedClasses(root) {
  const defined = new Set();
  for (const file of stylesheetFiles(root)) {
    const content = readFileSync(file, "utf8");
    for (const block of cssBlocks(content)) {
      for (const match of block.selector.matchAll(/\.([A-Za-z_][\w-]*)/g)) {
        defined.add(match[1]);
      }
    }
  }
  return defined;
}

function referencedClasses(root) {
  const refs = new Map();
  const attribute =
    /class(?:Name)?\s*=\s*\{?\s*("([^"]*)"|'([^']*)'|`([^`]*)`)/g;
  for (const file of surfaceFiles(root)) {
    const rel = relative(root, file);
    const content = readFileSync(file, "utf8");
    for (const match of content.matchAll(attribute)) {
      const raw = match[2] ?? match[3] ?? match[4] ?? "";
      const isTemplate = match[4] !== undefined;
      const parts = isTemplate ? raw.split(/\$\{[^}]*\}/) : [raw];
      parts.forEach((part, partIndex) => {
        const tokens = part.split(/\s+/).filter(Boolean);
        tokens.forEach((token, tokenIndex) => {
          const fragment =
            isTemplate &&
            ((partIndex < parts.length - 1 &&
              tokenIndex === tokens.length - 1) ||
              (partIndex > 0 && tokenIndex === 0));
          if (!refs.has(token)) {
            refs.set(token, {
              file: rel,
              line: lineOf(content, match.index),
              fragment,
            });
          }
        });
      });
    }
  }
  return refs;
}

export function deadClassFindings(root, allowlist) {
  const findings = [];
  const defined = definedClasses(root);
  const refs = referencedClasses(root);
  for (const [token, ref] of refs) {
    if (defined.has(token)) {
      continue;
    }
    if (
      ref.fragment &&
      [...defined].some(
        (name) => name.startsWith(token) || name.endsWith(token),
      )
    ) {
      continue;
    }
    if (token in allowlist) {
      continue;
    }
    findings.push(
      `${ref.file}:${ref.line}: class "${token}" is referenced but defined in no stylesheet — style it, remove it, or name its non-CSS consumer in tools/check-data.mjs`,
    );
  }
  for (const name of Object.keys(allowlist)) {
    if (defined.has(name)) {
      findings.push(
        `dead-classes allowlist: stale entry "${name}" — the class has gained a stylesheet definition`,
      );
    } else if (!refs.has(name)) {
      findings.push(
        `dead-classes allowlist: stale entry "${name}" — the class is no longer referenced`,
      );
    }
  }
  return findings;
}
