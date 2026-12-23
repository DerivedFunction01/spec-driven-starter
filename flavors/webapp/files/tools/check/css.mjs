// CSS block parsing, shared by the value-slot and
// dead-class checks: comment-blanked, nesting-aware blocks
// with their selectors and source offsets.

export function cssBlocks(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, (m) =>
    m.replace(/[^\n]/g, " "),
  );
  const blocks = [];
  const walk = (chunk, base) => {
    let at = 0;
    while (at < chunk.length) {
      const open = chunk.indexOf("{", at);
      if (open < 0) {
        return;
      }
      const selector = chunk.slice(at, open).trim();
      let depth = 1;
      let close = open + 1;
      while (close < chunk.length && depth > 0) {
        if (chunk[close] === "{") depth += 1;
        if (chunk[close] === "}") depth -= 1;
        close += 1;
      }
      const body = chunk.slice(open + 1, close - 1);
      if (body.includes("{")) {
        walk(body, base + open + 1);
      } else if (selector) {
        blocks.push({ selector, body, index: base + at });
      }
      at = close;
    }
  };
  walk(text, 0);
  return blocks;
}

export function slotViolation(body) {
  const capped = /max-width\s*:\s*[\d.]+%/.test(body);
  const nowrap = /white-space\s*:\s*nowrap/.test(body);
  const ellipsis = /text-overflow\s*:\s*ellipsis/.test(body);
  if (capped && (nowrap || ellipsis)) {
    return "value-cap-clip";
  }
  if (nowrap && ellipsis) {
    return "value-nowrap-clip";
  }
  return null;
}
