// A small structural reader for Python source, shared by
// the Node twins of the AST-shaped registry scanners
// (time_ownership, writer_uniqueness) and by the comment
// and docstring surfaces of living_dates. It tokenizes,
// groups logical lines, builds the def/class block tree,
// and extracts call sites and statement shapes. It is a
// shape reader, not a Python interpreter: f-string
// interiors are opaque string content, and decorator
// expressions ride their def's header, as documented in
// the fixtures README.

const NAME_START = /[\p{L}_]/u;
const NAME_PART = /[\p{L}\p{N}_]/u;
const MULTI_OPS = [
  "**=", "//=", "==", "!=", "<=", ">=", ":=", "->", "**", "//",
  "<<", ">>", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "...",
];

function decodeString(raw, prefix, quote, triple) {
  let body = raw;
  const isRaw = prefix.toLowerCase().includes("r");
  if (!isRaw) {
    body = body.replace(/\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8}|[0-7]{1,3}|.)/gs, (m, g) => {
      switch (g[0]) {
        case "n": return "\n";
        case "t": return "\t";
        case "r": return "\r";
        case "\\": return "\\";
        case "'": return "'";
        case '"': return '"';
        case "x": return String.fromCharCode(parseInt(g.slice(1), 16));
        case "u": return String.fromCharCode(parseInt(g.slice(1), 16));
        case "U": return String.fromCodePoint(parseInt(g.slice(1), 16));
        default:
          if (/^[0-7]+$/.test(g)) return String.fromCharCode(parseInt(g, 8));
          return "\\" + g;
      }
    });
  }
  return body;
}

// Tokenize Python source. Returns physical tokens plus the
// comment list; string tokens carry their decoded value,
// prefix, and line span.
export function lexPython(text) {
  const tokens = [];
  const comments = [];
  let i = 0;
  let line = 1;
  const n = text.length;
  const isQuote = (c) => c === "'" || c === '"';
  while (i < n) {
    const c = text[i];
    if (c === "\n") {
      tokens.push({ t: "nl", v: "\n", line });
      line += 1;
      i += 1;
      continue;
    }
    if (c === " " || c === "\t" || c === "\r" || c === "\f" || c === "\v") {
      i += 1;
      continue;
    }
    if (c === "\\" && text[i + 1] === "\n") {
      line += 1;
      i += 2;
      continue;
    }
    if (c === "#") {
      let j = i;
      while (j < n && text[j] !== "\n") j += 1;
      comments.push({ line, text: text.slice(i, j) });
      i = j;
      continue;
    }
    // String, possibly with a prefix.
    let prefix = "";
    let q = -1;
    if (isQuote(c)) {
      q = i;
    } else if (/[rRbBuUfF]/.test(c)) {
      let j = i;
      while (j < n && /[rRbBuUfF]/.test(text[j]) && j - i < 2) j += 1;
      if (isQuote(text[j])) {
        prefix = text.slice(i, j);
        q = j;
      }
    }
    if (q >= 0) {
      const quote = text[q];
      const triple = text.startsWith(quote.repeat(3), q);
      const bodyStart = q + (triple ? 3 : 1);
      let j = bodyStart;
      const startLine = line;
      while (j < n) {
        if (text[j] === "\\") {
          if (text[j + 1] === "\n") line += 1;
          j += 2;
          continue;
        }
        if (text[j] === "\n") {
          if (!triple) break;
          line += 1;
          j += 1;
          continue;
        }
        if (text[j] === quote) {
          if (triple) {
            if (text.startsWith(quote.repeat(3), j)) {
              j += 3;
              break;
            }
            j += 1;
            continue;
          }
          j += 1;
          break;
        }
        j += 1;
      }
      const rawBody = text.slice(bodyStart, triple ? Math.max(bodyStart, j - 3) : j - 1);
      tokens.push({
        t: "str",
        v: text.slice(i, j),
        value: decodeString(rawBody, prefix, quote, triple),
        prefix,
        line: startLine,
        endLine: line,
      });
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < n && /[0-9A-Za-z_.]/.test(text[j])) j += 1;
      tokens.push({ t: "num", v: text.slice(i, j), line });
      i = j;
      continue;
    }
    if (NAME_START.test(c)) {
      let j = i;
      while (j < n && NAME_PART.test(text[j])) j += 1;
      tokens.push({ t: "name", v: text.slice(i, j), line });
      i = j;
      continue;
    }
    const rest = text.slice(i, i + 3);
    const op = MULTI_OPS.find((o) => rest.startsWith(o));
    if (op) {
      tokens.push({ t: "op", v: op, line });
      i += op.length;
      continue;
    }
    tokens.push({ t: "op", v: c, line });
    i += 1;
  }
  return { tokens, comments };
}

// Group tokens into logical lines: a newline ends a
// logical line only at bracket depth zero. Each logical
// line carries its indent (tabs expanded by eights) and
// its first token's physical line.
export function logicalLines(text, lexed) {
  const rawLines = text.split("\n");
  const indentOf = (physLine) => {
    const m = /^[\t ]*/.exec(rawLines[physLine - 1] || "")[0];
    let col = 0;
    for (const ch of m) col = ch === "\t" ? col + (8 - (col % 8)) : col + 1;
    return col;
  };
  const lines = [];
  let cur = [];
  let depth = 0;
  const flush = () => {
    if (cur.length > 0) {
      lines.push({ tokens: cur, line: cur[0].line, indent: indentOf(cur[0].line) });
      cur = [];
    }
  };
  for (const tok of lexed.tokens) {
    if (tok.t === "nl") {
      if (depth === 0) flush();
      continue;
    }
    if (tok.t === "op") {
      if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
      if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
    }
    cur.push(tok);
  }
  flush();
  return lines;
}

function splitStatements(tokens) {
  const stmts = [];
  let cur = [];
  let depth = 0;
  for (const tok of tokens) {
    if (tok.t === "op") {
      if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
      if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
      if (tok.v === ";" && depth === 0) {
        if (cur.length) stmts.push(cur);
        cur = [];
        continue;
      }
    }
    cur.push(tok);
  }
  if (cur.length) stmts.push(cur);
  return stmts;
}

function headerSplit(tokens) {
  // The colon ending a def/class header: the first colon
  // at bracket depth zero after the parameter/base list.
  let depth = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok.t !== "op") continue;
    if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
    else if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
    else if (tok.v === ":" && depth === 0) return i;
  }
  return -1;
}

// Build the block tree. Node: {kind, name, line, stmts,
// children}; a stmt is {tokens, line}. Only def/class open
// a scope; every other deeper-indented line rides the
// enclosing scope, as the Python AST walk does.
export function parseBlocks(lines) {
  const root = { kind: "module", name: "", line: 0, stmts: [], children: [] };
  function parseInto(node, start, parentIndent) {
    let idx = start;
    let pendingDecorators = [];
    while (idx < lines.length) {
      const ln = lines[idx];
      if (ln.tokens.length === 0) {
        idx += 1;
        continue;
      }
      if (ln.indent <= parentIndent) break;
      const toks = ln.tokens;
      const isDef =
        (toks[0].t === "name" && toks[0].v === "def") ||
        (toks[0].t === "name" && toks[0].v === "async" &&
          toks[1] && toks[1].t === "name" && toks[1].v === "def");
      const isClass = toks[0].t === "name" && toks[0].v === "class";
      if (toks[0].t === "op" && toks[0].v === "@") {
        pendingDecorators.push({ tokens: toks, line: ln.line });
        idx += 1;
        continue;
      }
      if (isDef || isClass) {
        const kwIdx = toks.findIndex(
          (t) => t.t === "name" && (t.v === "def" || t.v === "class"),
        );
        const nameTok = toks.slice(kwIdx + 1).find((t) => t.t === "name");
        const child = {
          kind: isDef ? "def" : "class",
          name: nameTok ? nameTok.v : "",
          line: ln.line,
          stmts: [],
          children: [],
          headerStmts: pendingDecorators,
        };
        pendingDecorators = [];
        node.children.push(child);
        const colon = headerSplit(toks);
        idx += 1;
        if (colon >= 0 && colon < toks.length - 1) {
          for (const st of splitStatements(toks.slice(colon + 1))) {
            child.stmts.push({ tokens: st, line: ln.line });
          }
        }
        idx = parseInto(child, idx, ln.indent);
        continue;
      }
      for (const st of pendingDecorators) node.stmts.push(st);
      pendingDecorators = [];
      for (const st of splitStatements(toks)) {
        node.stmts.push({ tokens: st, line: ln.line });
      }
      idx += 1;
    }
    return idx;
  }
  parseInto(root, 0, -1);
  return root;
}

// The token index where a bracketed span starting at
// tokens[i] (an opener) ends (its matching closer).
export function matchBracket(tokens, i) {
  let depth = 0;
  for (let j = i; j < tokens.length; j += 1) {
    const tok = tokens[j];
    if (tok.t !== "op") continue;
    if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
    if (tok.v === ")" || tok.v === "]" || tok.v === "}") {
      depth -= 1;
      if (depth === 0) return j;
    }
  }
  return tokens.length - 1;
}

// Split an argument token span at top-level commas.
export function splitArgs(tokens) {
  const args = [];
  let cur = [];
  let depth = 0;
  for (const tok of tokens) {
    if (tok.t === "op") {
      if (tok.v === "(" || tok.v === "[" || tok.v === "{") depth += 1;
      if (tok.v === ")" || tok.v === "]" || tok.v === "}") depth -= 1;
      if (tok.v === "," && depth === 0) {
        args.push(cur);
        cur = [];
        continue;
      }
    }
    cur.push(tok);
  }
  if (cur.length || args.length) args.push(cur);
  return args.filter((a) => a.length > 0 || args.length > 1);
}

// Extract call sites from a token span. A site: {name,
// kind ('name'|'attr'), line, valueTokens (the func's
// value chain for attr calls), argList (token spans)}.
export function collectCalls(tokens) {
  const sites = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok.t !== "name") continue;
    const next = tokens[i + 1];
    const isCallParen = next && next.t === "op" && next.v === "(";
    const prev = tokens[i - 1];
    const isAttr = prev && prev.t === "op" && prev.v === ".";
    if (!isCallParen) continue;
    const close = matchBracket(tokens, i + 1);
    const argList = splitArgs(tokens.slice(i + 2, close));
    if (isAttr) {
      // Walk the postfix value chain back from the token
      // before the dot, tracking the chain's first token.
      let s = i - 2;
      let depth = 0;
      let start = s + 1;
      while (s >= 0) {
        const t = tokens[s];
        if (t.t === "op" && (t.v === ")" || t.v === "]")) {
          depth += 1;
          start = s;
          s -= 1;
          continue;
        }
        if (t.t === "op" && (t.v === "(" || t.v === "[")) {
          depth -= 1;
          if (depth < 0) break;
          start = s;
          s -= 1;
          continue;
        }
        if (depth > 0) {
          start = s;
          s -= 1;
          continue;
        }
        if (t.t === "op" && t.v === ".") {
          start = s;
          s -= 1;
          continue;
        }
        if (t.t === "name" || t.t === "num" || t.t === "str") {
          start = s;
          if (s - 1 >= 0 && tokens[s - 1].t === "op" && tokens[s - 1].v === ".") {
            s -= 1;
            continue;
          }
          break;
        }
        break;
      }
      sites.push({
        name: tok.v,
        kind: "attr",
        line: tok.line,
        valueTokens: tokens.slice(start, i - 1),
        argList,
      });
    } else {
      sites.push({ name: tok.v, kind: "name", line: tok.line, valueTokens: [], argList });
    }
  }
  return sites;
}

// Token spans of lambda bodies within a token array, for
// scope-call exclusion: a lambda's body runs to the end
// of its expression (a top-level comma, an enclosing
// closer, or the span's end).
export function lambdaSpans(tokens) {
  const spans = [];
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];
    if (tok.t !== "name" || tok.v !== "lambda") continue;
    let depth = 0;
    let colon = -1;
    for (let j = i + 1; j < tokens.length; j += 1) {
      const t = tokens[j];
      if (t.t !== "op") continue;
      if (t.v === "(" || t.v === "[" || t.v === "{") depth += 1;
      else if (t.v === ")" || t.v === "]" || t.v === "}") depth -= 1;
      else if (t.v === ":" && depth === 0) {
        colon = j;
        break;
      }
    }
    if (colon < 0) continue;
    depth = 0;
    let end = tokens.length;
    for (let j = colon + 1; j < tokens.length; j += 1) {
      const t = tokens[j];
      if (t.t !== "op") continue;
      if (t.v === "(" || t.v === "[" || t.v === "{") depth += 1;
      else if (t.v === ")" || t.v === "]" || t.v === "}") {
        if (depth === 0) {
          end = j;
          break;
        }
        depth -= 1;
      } else if (t.v === "," && depth === 0) {
        end = j;
        break;
      }
    }
    spans.push([colon + 1, end]);
  }
  return spans;
}

// Strings and identifiers named by an expression span:
// decoded string values, and every name plus attribute
// name, in order.
export function exprFacts(tokens) {
  const strings = [];
  const idents = [];
  tokens.forEach((tok, idx) => {
    if (tok.t === "str") strings.push(tok.value);
    if (tok.t === "name") idents.push(tok.v);
    void idx;
  });
  return { strings, idents };
}

// A canonical serialization of an expression span, the
// stand-in for the Python form's ast.dump identity:
// token texts joined, string constants by decoded value,
// redundant outer parentheses stripped.
export function serializeExpr(tokens) {
  let toks = tokens.slice();
  while (
    toks.length >= 2 &&
    toks[0].t === "op" &&
    toks[0].v === "(" &&
    matchBracket(toks, 0) === toks.length - 1
  ) {
    toks = toks.slice(1, -1);
  }
  return toks
    .map((t) => (t.t === "str" ? `S:${JSON.stringify(t.value)}` : `${t.t}:${t.v}`))
    .join(" ");
}

export function isSingleName(tokens) {
  return tokens.length === 1 && tokens[0].t === "name" ? tokens[0].v : null;
}
