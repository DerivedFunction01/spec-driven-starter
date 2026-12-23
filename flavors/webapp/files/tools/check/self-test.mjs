// Self-test: synthetic fixture trees exercising every rule,
// the allowlist verification leg, and the stale-entry rules.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { deadClassFindings } from "./dead-classes.mjs";
import { rawElementFindings, verifyRawAllowlist } from "./raw-elements.mjs";
import { valueSlotFindings } from "./value-slots.mjs";

export function selfTest() {
  const root = mkdtempSync(join(tmpdir(), "webapp-check-selftest-"));
  const failures = [];
  const expect = (cond, label) => {
    if (!cond) failures.push(label);
  };
  try {
    const write = (rel, body) => {
      const path = join(root, rel);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, body, "utf8");
    };
    write(
      "apps/web/bad.tsx",
      'export const A = () => <button type="button">Hi</button>;\n',
    );
    write(
      "apps/web/multi.tsx",
      'export const B = () => (\n  <select\n    name="x"\n  >\n    <option />\n  </select>\n);\n',
    );
    write(
      "apps/web/carrier.tsx",
      'export const C = () => <input type="hidden" name="id" />;\n',
    );
    write(
      "apps/web/page.tsx",
      'export const P = () => <div className="defined ghost tone-warm">x</div>;\n' +
        "export const Q = ({ tone }) => <div className={`tone-${tone}`}>y</div>;\n",
    );
    write(
      "apps/web/styles.css",
      ".defined { color: red; }\n" +
        ".tone-warm { color: orange; }\n" +
        ".capped { max-width: 46%; white-space: nowrap; text-overflow: ellipsis; }\n" +
        ".squeezed { white-space: nowrap; text-overflow: ellipsis; }\n" +
        ".fine { max-width: 46%; }\n",
    );

    const raw = rawElementFindings(root, [
      {
        file: "apps/web/carrier.tsx",
        element: "input[type=hidden]",
        reason: "fixture carrier",
        claim: { type: "carrier" },
      },
    ]);
    expect(
      raw.length === 2,
      `raw elements: expected 2 findings, got ${raw.length}: ${raw.join(" | ")}`,
    );
    expect(
      raw.some((f) => f.includes("bad.tsx:1")) &&
        raw.some((f) => f.includes("multi.tsx:2")),
      "raw elements: the button and the multi-line select are flagged at their lines",
    );
    const verified = verifyRawAllowlist(root, [
      {
        file: "apps/web/carrier.tsx",
        element: "input[type=hidden]",
        claim: { type: "carrier" },
      },
      {
        file: "apps/web/ghost.tsx",
        element: "button",
        claim: { type: "standin" },
      },
      { file: "apps/web/bad.tsx", element: "button", reason: "prose only" },
      {
        file: "apps/web/bad.tsx",
        element: "button",
        claim: {
          type: "dress",
          cite: [{ stylesheet: "apps/web/styles.css", selector: ".missing" }],
        },
      },
    ]);
    expect(
      verified.length === 3,
      `allowlist verification: expected 3 failures, got ${verified.length}`,
    );
    expect(
      verified.some((f) => f.file === "apps/web/ghost.tsx") &&
        verified.some((f) =>
          f.message.includes("no machine-checkable claim"),
        ) &&
        verified.some((f) =>
          f.message.includes('carries no selector ".missing"'),
        ),
      "allowlist verification: dead file, prose-only entry, and bad citation each fail",
    );

    const slots = valueSlotFindings(root, []);
    expect(
      slots.length === 2,
      `value slots: expected 2 findings, got ${slots.length}: ${slots.join(" | ")}`,
    );
    expect(
      slots.some((f) => f.includes("value-cap-clip")) &&
        slots.some((f) => f.includes("value-nowrap-clip")),
      "value slots: both rules fire; the uncapped .fine slot stays clean",
    );
    const staleSlot = valueSlotFindings(root, [
      { file: "apps/web/styles.css", selector: ".fine", reason: "fixture" },
    ]);
    expect(
      staleSlot.some((f) => f.includes("stale entry")),
      "value slots: an entry whose slot carries no pattern is stale",
    );

    const dead = deadClassFindings(root, {});
    expect(
      dead.length === 1,
      `dead classes: expected 1 finding, got ${dead.length}: ${dead.join(" | ")}`,
    );
    expect(
      dead[0]?.includes('"ghost"'),
      "dead classes: the undefined class is flagged",
    );
    const deadAllowed = deadClassFindings(root, { ghost: "fixture consumer" });
    expect(
      deadAllowed.length === 0,
      "dead classes: a named consumer exempts the class",
    );
    const deadStale = deadClassFindings(root, { defined: "fixture consumer" });
    expect(
      deadStale.some((f) => f.includes("stale entry")),
      "dead classes: an entry for a now-defined class is stale",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  if (failures.length > 0) {
    for (const failure of failures) {
      console.error(`check self-test FAIL: ${failure}`);
    }
    process.exit(1);
  }
  console.log(
    "check self-test: pass (raw elements flagged incl. multi-line tags, carrier verified, dead/prose-only/bad-citation allowlist entries fail, both value-slot rules fire, dead class flagged and exempted by a named consumer, stale entries flagged)",
  );
}
