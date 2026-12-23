// The surface checks' file population. Rendered surfaces
// live under apps/; packages/ is the component-library home,
// where raw elements are the library's own business.
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const SKIP_DIRS = new Set(["node_modules", "dist", ".next", ".git"]);
const SURFACE_EXTENSIONS = [".ts", ".tsx", ".jsx", ".html"];
const TEST_FILE = /\.(test|spec)\.(ts|tsx|jsx)$/;

export function walkFiles(dir, extensions, out = []) {
  if (!existsSync(dir)) {
    return out;
  }
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) {
      continue;
    }
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      walkFiles(full, extensions, out);
    } else if (extensions.some((ext) => entry.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

export function surfaceFiles(root) {
  return walkFiles(join(root, "apps"), SURFACE_EXTENSIONS).filter(
    (file) => !TEST_FILE.test(file),
  );
}

export function stylesheetFiles(root) {
  return [
    ...walkFiles(join(root, "apps"), [".css"]),
    ...walkFiles(join(root, "packages"), [".css"]),
  ];
}

export function lineOf(content, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (content[i] === "\n") {
      line += 1;
    }
  }
  return line;
}
