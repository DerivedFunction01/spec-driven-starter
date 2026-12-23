// Raw elements: a raw interactive element renders only
// where an allowlist entry in tools/check-data.mjs covers
// it, and every entry's claim is re-proved on each run.
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { lineOf, surfaceFiles } from "./walk.mjs";

const TAG_PATTERN =
  /<(button|input|select|textarea|output|details|summary)(?=[\s/>])/g;
const TYPE_PATTERN = /type\s*=\s*\{?\s*["']([a-z][a-z0-9-]*)["']/;

function elementKind(tag, content, index) {
  if (tag !== "input") {
    return tag;
  }
  const tagText = content.slice(index, index + 1000).split(">")[0] ?? "";
  const type = TYPE_PATTERN.exec(tagText)?.[1];
  return type ? `input[type=${type}]` : "input";
}

function occurrencesOf(content) {
  const occurrences = [];
  for (const match of content.matchAll(TAG_PATTERN)) {
    const tag = match[1] ?? "";
    occurrences.push({
      tag,
      kind: elementKind(tag, content, match.index),
      index: match.index,
      tagText:
        content.slice(match.index, match.index + 2000).split(">")[0] ?? "",
    });
  }
  return occurrences;
}

function collapseWhitespace(text) {
  return text.replace(/\s+/g, " ");
}

function selectorPresent(cssText, selector) {
  const haystack = collapseWhitespace(cssText);
  const needle = collapseWhitespace(selector);
  let at = haystack.indexOf(needle);
  while (at >= 0) {
    const before = at === 0 ? "" : haystack[at - 1];
    const after = haystack[at + needle.length] ?? "";
    if (!/[A-Za-z0-9_-]/.test(before) && !/[A-Za-z0-9_-]/.test(after)) {
      return true;
    }
    at = haystack.indexOf(needle, at + 1);
  }
  return false;
}

const CLAIM_CHECKS = {
  dress({ entry, stylesheetText }) {
    const messages = [];
    const cite = entry.claim.cite;
    if (!Array.isArray(cite) || cite.length === 0) {
      return [
        "a dress claim carries no citation — name the stylesheet and the selector",
      ];
    }
    for (const { stylesheet, selector } of cite) {
      if (
        typeof stylesheet !== "string" ||
        typeof selector !== "string" ||
        !selector
      ) {
        messages.push(
          "a citation is malformed (stylesheet and selector must be non-empty strings)",
        );
        continue;
      }
      const css = stylesheetText(stylesheet);
      if (css === null) {
        messages.push(`cited stylesheet ${stylesheet} does not exist`);
      } else if (!selectorPresent(css, selector)) {
        messages.push(
          `cited stylesheet ${stylesheet} carries no selector "${selector}"`,
        );
      }
    }
    return messages;
  },
  carrier({ entry, occurrences }) {
    if (entry.element !== "input[type=hidden]") {
      return [
        `a carrier claim covers input[type=hidden] only, not <${entry.element}>`,
      ];
    }
    return occurrences.some((o) => o.kind === "input[type=hidden]")
      ? []
      : [
          "no hidden input remains in the file — the carrier claim does not check out",
        ];
  },
  picker({ entry, occurrences }) {
    if (entry.element !== "input[type=file]") {
      return [
        `a picker claim covers input[type=file] only, not <${entry.element}>`,
      ];
    }
    return occurrences.some(
      (o) => o.kind === "input[type=file]" && /\bhidden\b/.test(o.tagText),
    )
      ? []
      : [
          "the file's file input is not rendered hidden — the picker claim does not check out",
        ];
  },
  standin() {
    return [];
  },
  labelled({ entry, occurrences, content }) {
    const unlabelled = occurrences.filter(
      (o) => !/aria-label\s*=/.test(o.tagText),
    );
    if (unlabelled.length === 0) {
      return [];
    }
    const first = unlabelled[0];
    return [
      `${unlabelled.length} occurrence(s) of <${entry.element}> carry no aria-label (first at line ${lineOf(content, first.index)})`,
    ];
  },
};

export function verifyRawAllowlist(root, allowlist) {
  const failures = [];
  const cssCache = new Map();
  const stylesheetText = (rel) => {
    if (!cssCache.has(rel)) {
      const abs = join(root, rel);
      cssCache.set(rel, existsSync(abs) ? readFileSync(abs, "utf8") : null);
    }
    return cssCache.get(rel);
  };
  for (const entry of allowlist) {
    const fail = (message) =>
      failures.push({ file: entry.file, element: entry.element, message });
    const abs = join(root, entry.file);
    if (!existsSync(abs)) {
      fail(
        "the entry's file no longer exists — the exemption has no subject; remove it or re-argue it",
      );
      continue;
    }
    const content = readFileSync(abs, "utf8");
    const occurrences = occurrencesOf(content).filter(
      (o) => o.kind === entry.element || o.tag === entry.element,
    );
    if (occurrences.length === 0) {
      fail(
        `the file no longer contains a raw <${entry.element}> — the exemption has no subject; remove it or re-argue it`,
      );
      continue;
    }
    const claim = entry.claim;
    if (!claim || typeof claim.type !== "string") {
      fail(
        "the entry carries no machine-checkable claim — a prose reason alone no longer exempts",
      );
      continue;
    }
    const check = CLAIM_CHECKS[claim.type];
    if (!check) {
      fail(
        `unknown claim type "${claim.type}" — the claim set is closed; argue a new type in tools/check/raw-elements.mjs`,
      );
      continue;
    }
    for (const message of check({
      entry,
      occurrences,
      content,
      stylesheetText,
    })) {
      fail(message);
    }
  }
  return failures;
}

export function rawElementFindings(root, allowlist) {
  const findings = [];
  for (const failure of verifyRawAllowlist(root, allowlist)) {
    findings.push(
      `${failure.file} <${failure.element}>: allowlist verification: ${failure.message}`,
    );
  }
  for (const file of surfaceFiles(root)) {
    const rel = relative(root, file);
    const content = readFileSync(file, "utf8");
    for (const occurrence of occurrencesOf(content)) {
      const covered = allowlist.some(
        (entry) =>
          entry.file === rel &&
          (entry.element === occurrence.kind ||
            entry.element === occurrence.tag),
      );
      if (covered) {
        continue;
      }
      findings.push(
        `${rel}:${lineOf(content, occurrence.index)}: raw <${occurrence.kind}> renders outside the designed components — convert it to the kit component, or argue an allowlist entry in tools/check-data.mjs`,
      );
    }
  }
  return findings;
}
