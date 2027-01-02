# Node gate scanners

The gate's scanner modules under `tools/gate/scanners/`, one section
per scanner: its mechanism, its target-supplied data contract, and,
for scanners lifted or adapted from a programme gate, the adaptation
statement (what the generic form keeps, what it drops as domain).

## The register contract

The corpus states the rule (docs/supervision-rules.md,
Gates: findings are cured at detection, never carried
as debt). Its consequence for target-supplied data is
the contract every scanner below stands under: a data
file declares population, vocabulary, and form, and no
data file records a measured instance of a convicted
class and passes it at that face. Exact-count
allowances and shrink-only baselines are the retired
forms of that defect; a scanner whose data contract
carries one is defective in form, and the cure retires
the form rather than lowering the face.

## The biome leg and the gate tree's lint contract

The runner carries one lint leg beside its scanner
legs: a target carrying a biome contract (a biome.json
at its root and the pinned binary in its node_modules)
is linted whole-tree by that contract, PASS only on
exit code 0, warnings riding as notices; a target
carrying neither has no biome leg. The binary is the
target's own, never a global install.

The gate tree's own lint contract is the overrides
entry below, which every biome-carrying target applies
verbatim to its own biome.json (the config file is the
repo's own; the entry's text is the machinery's). The
two rules it disables are the machinery's legitimate
idioms: assignment inside a global regex's exec loop,
and control characters in the population module's
line-boundary regex, whose subject is control
characters.

```json
"overrides": [
  {
    "includes": ["tools/gate/**"],
    "linter": {
      "rules": {
        "suspicious": {
          "noAssignInExpressions": "off",
          "noControlCharactersInRegex": "off"
        }
      }
    }
  }
]
```

Per-site classes narrower than a rule (a literal that
is test data, a deliberate RegExp construction) ride
biome-ignore comments at the site, never this entry.

## asset-detail

Scanner: asset-detail
Rule: ASSET-DETAIL

Mechanism: a measured asset must carry the detail its declared
class promises, must declare the basis it stands on, and must not
be a primitive wearing an asset's name. The scanner measures
Wavefront OBJ assets (the text mesh form a stdlib parser can
measure exactly): vertex, face, and group counts, byte size,
bounding-box ratios, and `# key: value` header metadata.

  - Stub ban: an asset of 8 vertices and at most 12 faces is a
    bare box primitive; it fails closed at every class and level.
  - Class floors: the target's data declares classes — a name, a
    path pattern, and floors {minVertices, minFaces, minGroups,
    minBytes}. An asset below its class floor fails. Floors are
    determinations and live in data, never in this module.
  - Basis honesty: an asset declares its basis in its header
    (default key `basis`) from a declared vocabulary (default:
    proxy, held, documented, nominal, unverified). A missing
    basis is a notice; an unrecognized one is an error.
  - Template collapse: two assets of distinct identity (file name
    with iteration/version suffixes stripped) sharing an identical
    topology fingerprint or signature are one template wearing
    several names, and fail.

Data (target-supplied, tools/gate/data/asset-detail.json):
  { "assetRoots": ["."], "extensions": [".obj"], "exempt": [],
    "classes": [{ "name": "...", "match": "regex on the path",
      "floors": { "minVertices": 0, "minFaces": 0,
                  "minGroups": 0, "minBytes": 0 } }],
    "basisKey": "basis",
    "basisValues": ["proxy", "held", "documented", "nominal",
                    "unverified"],
    "lodScales": { "2": 0.55, "3": 0.35 } }
An asset's level is read from a `lod[-_]?N` path marker or the
header's lod value; scales apply only when lodScales is declared.
Exempt paths are stated in data (drill fixtures are the standing
example: they exist to be convicted by their own drills).

Adaptation (from the tracker gate's asset-detail-gate):
Keeps: OBJ measurement, the bare-cube ban, per-class quantitative
floors with level scaling, the basis vocabulary check, and the
fingerprint/topology template-collapse census.
Drops, each because it is the tracker's domain, not a mechanism:
the filename-keyword classifier (its vehicle/equipment/tool
vocabulary and model names) — classes are declared in data and
matched by path pattern instead; the hardcoded floor table —
floors are determinations, and the census records the tracker's
set and the asset_modeling_qa skill's set already disagreeing,
which is exactly why no floor ships in code; the named-asset
contract checks (one model's wheel count, one trailer family's
cab rule) and the named-part ban — single-programme asset
contracts; the pack discovery and external manifest indexing —
the collection layout is the target's; and the built-output
mirror check — mirror freshness is the release-freshness
mechanism's ground, not this leg's.

## privacy-gates-counted

Scanner: privacy-gates-counted
Rule: PRIVACY-GATES-COUNTED

Mechanism: every collection manifest in the tree declares its
privacy exclusions in counted form, and no asset carried beside a
manifest is a zero-byte file. A declaration is counted when it is
a list (its length is the count) or an object {count, items} whose
count equals the length of items; any other shape is a declaration
that cannot be counted and fails. A manifest with no declaration,
or an empty one, is a notice: the absence is on the record, never
silent. An asset file of zero bytes beside a manifest is an error:
an empty asset is a stand-in wearing an asset's name.

Data (target-supplied, tools/gate/data/privacy-gates-counted.json):
  { "manifestName": "manifest.json", "field": "privacy_exclusions",
    "assetDirs": ["assets"] }
Defaults are as shown; a data file overrides any subset.

Adaptation (from the tracker gate's privacy-gate-counted):
Keeps: the counted-declaration check, the missing/empty
declaration as a notice, and the zero-byte asset as an error.
Drops: pack discovery (the tracker's packs/<pack>/manifest.json
layout) — collection layout is the target's, so the generic form
finds manifests by name anywhere in the tree; the field name
privacy_exclusions_enforced — the tracker's manifest vocabulary,
now data with a generic default; and the MAKING-PLAN provenance
citation, which is the tracker's programme record, not a rule.
Adds: the {count, items} declaration shape with count verified
against items — the declared-count-matches-enumerated-count
kernel the tracker family carries in its register-drift leg.

## release-freshness

Scanner: release-freshness
Rule: RELEASE-FRESHNESS

Mechanism: a release manifest is a claim about built artifacts,
and the claim is checked against the artifacts themselves. The
manifest declares an artifacts map — each entry a path, a byte
count, and a sha256 — and every entry must name a file that
exists with exactly those bytes and that hash. A stale manifest
(an artifact rebuilt, a hash unrefreshed) fails closed: the
release face is wrong until the manifest is regenerated.

Data (target-supplied, tools/gate/data/release-freshness.json):
  { "manifests": ["RELEASE-MANIFEST.json"],
    "requiredFields": [] }
With no data file, a manifest standing at a default path is
checked (a tree carrying one claims the discipline); with a data
file, every manifest it names must stand and be fresh — an armed
leg whose manifest is missing fails. requiredFields names the
scalar fields each manifest must carry as non-empty strings;
the field list is the project's release vocabulary, so the
default is empty and the artifacts contract is the mechanism.

Adaptation (from the tracker gate's release-manifest-freshness):
Keeps: the artifacts contract (path, bytes, sha256 per entry),
hash-and-bytes freshness against the tree, and the fail-closed
posture.
Drops: the hardcoded scalar field list (release_id, version,
generated_at, built_at, base_candidate) — release vocabulary,
now data; the single fixed manifest filename — a project may
carry several release faces, named in data; and the tracker's
bespoke CLI and JSON output form — the generic leg rides the
gate's one registration and result form.

Seam: the overhaul plan's step 3 names a "manifest-freshness"
lift and step 5 names this release-manifest form; on inspection
of the tracker gate they are one mechanism — the tracker carries
exactly one freshness scanner, this one's source. This module is
that mechanism's generic form; a second module built from the
same source would be a duplicate, and the seam is named here so
the two steps land one scanner between them.

## stand-in-carriage

Scanner: stand-in-carriage
Rule: STAND-IN-CARRIAGE

Mechanism: provisional data is declared, never silent. The
scanner censuses stand-in markers (PLACEHOLDER, TBD, and kin) in
the tree's core source and reports every one as a notice — the
census is the deliverable, so a marker never fails the leg; what
fails a programme is a stand-in nobody can enumerate. The marker
list is data: a marker vocabulary is a project's own language for
"this is not the real thing yet."

Data (target-supplied, tools/gate/data/stand-in-carriage.json):
  { "roots": ["src"],
    "extensions": [".ts", ".tsx", ".js", ".jsx", ".mjs", ".py"],
    "markers": ["PLACEHOLDER", "TBD", "STAND-IN", "STUB_DATA",
                "LOREM IPSUM"] }
Defaults are as shown; a data file overrides any subset.

Adaptation (from the tracker gate's stand-in-carriage):
Keeps: the notice-only census and the marker set the tracker
implemented (its header also named TODO/FIXME/MOCK; the
implemented form governs, and a project that wants those words
declares them in data).
Drops: the hardcoded scope (the tracker's src/core tree and its
pack manifests) — the census's ruling is that the pack-manifest
scope does not cross; the generic form scans the roots the
target declares, defaulting to src/. The PROV-STAND-IN rule id
and its provenance citation are the tracker's programme record.

## reference-resolution

Scanner: reference-resolution
Rule: REFERENCE-RESOLUTION

Mechanism: a programme's referencing surface (a payload, a
schedule set) names anchors (machinery names, state names,
capability identifiers) that its repo documents are supposed
to carry. When the documents drop or rename an anchor and the
surface keeps naming it, the reference dangles in silence:
the surface dispatches against machinery no text stands
behind. The scanner extracts the anchors a target declares
(by pattern, and by an explicit name list for shapes a pattern
cannot see) from the declared surface files and roots, and
convicts every anchor the declared doc population does not
carry, at the anchor's first surface site. An anchor carried
by any document in the population resolves. The reverse
direction (a document naming machinery no surface uses) is a
census matter, not this leg's conviction.

The same leg carries the code-ward direction as verb parity:
a surface can mandate a CLI verb (`tool.py <verb>`) that the
tool's own source does not define, and that reference dangles
against code rather than docs. A target declares verb surfaces
in the same data file: the tool, the files or roots whose
mandates are read, a mandate pattern whose first capture group
is the verb, and a verb pattern whose first capture group is
a verb the tool's source defines (the argparse `add_parser`
form is the common case). A mandated verb with no definition
in the tool's source is convicted at its mandate site; an
unreadable declared tool fails closed.

The same leg carries a third direction as value parity: a
dispatch surface names filter values (a priority class list)
that select from a register, and a value matching no row of
that register selects nothing in silence. A target declares
value parity in the same data file: the surface files or
roots, a pattern whose first capture group is a filter value,
the register file (JSON array or JSONL rows), and the field
the values select by. A named value with no populated row
under that field is convicted at its surface site; an
unreadable declared register fails closed.

Data (target-supplied, tools/gate/data/reference-resolution.json):
  { "surface_files": [],
    "surface_roots": [],
    "surface_extensions": [".json", ".md", ".txt"],
    "doc_roots": ["docs"],
    "doc_extensions": [".md", ".txt"],
    "anchor_pattern": "\\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)+\\b",
    "anchor_names": [],
    "ignore": [],
    "verb_surfaces": [],
    "value_parity": [] }
Defaults are as shown; a data file overrides any subset. A
target with no data file declares no surface and the leg
stands idle; a data file whose declared surface holds no
files fails closed. Unreadable files in either population are
skipped with a notice, never a crash.

## register-population

Scanner: register-population
Rule: REGISTER-POPULATION

Mechanism: a register's selection key is the field its
consumers select by. A key populated on a minority of rows
makes selection a partial mechanism in silence: consumers
filter on a key most rows do not carry, and the unpopulated
rows are unreachable by the selection that governs them. The
scanner reads each declared register (a JSON array or JSONL
rows) and convicts a declared key whose populated share of
rows stands under its declared minimum (default: every row).
The declaration is the schema's population duty made
checkable: a register that lawfully stands partially
populated declares its share and carries the selection
behaviour over unpopulated rows on its own face, under the
register contract in the governance skill.

Data (target-supplied, tools/gate/data/register-population.json):
  { "registers": [{ "file": "ledger.jsonl", "key": "owner",
                    "min_share": 1 }] }
A target with no data file declares no registers and the leg
stands idle; a declared register that cannot be read or
parsed fails closed.

## test-live-seams

Scanner: test-live-seams
Rule: TEST-LIVE-SEAMS

Mechanism: tests run offline and isolated, on fakes: no real
sleeps, no live servers, no socket connects, no network
calls. A live seam inside a test source makes the suite's
verdict depend on timing, ports, and the network, and the
failure surfaces as flakiness rather than as a named defect.
The scanner reads the repo's test sources (files named as
tests: a test_ prefix, a _test or .test or .spec suffix, or
conftest.py, anywhere in the tree outside the gate's own
tree, runtime state, and any served directory) and convicts
each hit of four classes: real-sleep (a sleep call in a
Python test), live-server (a live HTTP server class, its
serve call, or a server factory), socket-connect (a socket
construction, a connection factory, or a connect call in a
file that works with sockets), and network-call (a urlopen
or fetch call). Helper files a suite invokes as tools are
not test sources by name and stand outside the population;
a suite that keeps test logic in a helper-named file
declares it in the data file's extra_files. Live-requiring
tests belong to a named tooling layer: a directory named
served is that layer's home and stands outside the
population.

Data (target-supplied, tools/gate/data/test-live-seams.json):
  { "extra_files": [] }
The data file declares population only, under the
register contract above: every hit in the population
convicts individually, and no allowance form stands. A
specimen string a scanner test feeds its subject is
carried as data the test reads, outside the population.
A target with no data file declares no extra files. An
unreadable test source is skipped with a notice, never
a crash.

## adapter-sniff

Scanner: adapter-sniff
Rule: AMBIENT-STATE.

The adapter layer receives its inputs explicitly; it never
sniffs ambient runtime state. The generic form of the rule
bans reads of ambient location and URL state inside the
adapter layer's directories. The scope directories and the
banned-pattern list are project data:

  tools/gate/data/adapter-sniff.json
  { "scopes": ["src/adapters"],
    "banned": [{ "id": "AMBIENT-HISTORY",
                 "pattern": "\\bhistory\\s*\\.\\s*state\\b" }] }

Defaults: scope src/adapters, and the ambient-URL set
(window.location, document.location, location.search,
location.hash, URLSearchParams). Comments are stripped
before matching, with offsets preserved, so a mention in a
comment is not a read. A scope directory that stands but
holds no source files is a fail-closed error; a tree with
no adapter scope at all records a notice and convicts
nothing.

## import-boundary

Scanner: import-boundary
Rule: IMPORT-BOUNDARY.

Whole-tree unidirectional layer boundaries for TypeScript and
JavaScript trees: the tree is divided into zones (directory
subtrees), and each zone declares the zones it may not import.
Relative import specifiers are resolved against the tree and
judged zone to zone; bare package specifiers are out of scope,
and path aliases are not resolved (a tree that routes imports
through aliases declares its zones over the aliased layout or
accepts the blind spot). The zone map is project data, supplied
by the target tree:

  tools/gate/data/import-boundary.json
  { "zones": [
      { "name": "models", "dir": "src/models",
        "mayNotImport": ["*"] },
      { "name": "core", "dir": "src/core",
        "mayNotImport": ["shell", "adapters"] }
    ],
    "extensions": [".ts", ".tsx"] }

A zone whose directory is missing or holds no source files is
a fail-closed error: a declared boundary over nothing is a
defect in the declaration. With no data file the leg runs
unconfigured and records a notice; it convicts nothing.

## typographic-separators

Scanner: typographic-separators
Rules: SEP-000 (fail-closed), SEP-001 (separator characters),
SEP-002 (separator glyph encodings).

Separation between items is structural, never a character:
em/en dashes, middots, and bullets -- as literal characters,
HTML entities, or JS/CSS escapes -- never serve as item
separation in rendered text, and a spaced pipe never joins
items in UI strings. The scan population is the target's
rendered-text roots (directories that carry UI text), named
in the scanner's data file when the defaults do not fit:

  tools/gate/data/typographic-separators.json
  { "roots": ["src", "public"],
    "extensions": [".tsx", ".css", ".html"],
    "ignoreFiles": ["src/io/userPaste.ts"],
    "bundleDirs": ["dist-hosted"] }

Defaults: roots src, app, components, ui, public, frontend,
web, shell, surfaces, dist-hosted, plus top-level files with a
scanned extension. bundleDirs name built-output directories
whose files get the one exact-match exemption below.

## chrome-membership

Scanner: chrome-membership
Rule: CHROME-MEMBERSHIP.

One home per surface, and retired homes stay retired. Which
homes are required and which are retired is project data:

  tools/gate/data/chrome-membership.json
  { "required": ["src/shell"],
    "retired": ["src/app/App.tsx", "src/themes"] }

A required home that does not stand is an error; a retired
home that stands again is an error. With no data file the
leg runs unconfigured and records a notice.

## component-roles

Scanner: component-roles
Rule: COMPONENT-ROLES.

A clickable element that is not a button must say what it is:
a <div> or <span> carrying onClick without an explicit role
attribute is flagged (notice). Part of the TSX accessibility
set, with duplicate-labels and nav-form. The component
directories scanned are project data:

  tools/gate/data/component-roles.json
  { "scopes": ["src/shell", "src/surfaces"] }

Defaults: src/shell, src/surfaces, src/components.

## duplicate-labels

Scanner: duplicate-labels
Rule: DUPLICATE-LABELS.

Two controls in one component file carrying the same literal
aria-label cannot be told apart by a screen reader user; the
duplication is flagged (notice). Part of the TSX
accessibility set, with component-roles and nav-form. The
component directories scanned are project data:

  tools/gate/data/duplicate-labels.json
  { "scopes": ["src/shell", "src/surfaces"] }

Defaults: src/shell, src/surfaces, src/components.

## header-actions

Scanner: header-actions
Rule: HEADER-ACTIONS.

A header block carrying more inline actions than the cap is
flagged (notice): past a handful of actions, a header stops
reading as a header and the actions belong in an overflow or
a toolbar. The cap and the component directories scanned
are project data:

  tools/gate/data/header-actions.json
  { "scopes": ["src/shell"], "maxActions": 6 }

Defaults: scopes src/shell, src/surfaces, src/components;
cap 6.

## nav-form

Scanner: nav-form
Rule: NAV-FORM.

A <nav> landmark without an accessible name (aria-label or
aria-labelledby) is flagged (notice): with more than one
navigation landmark in a shell, an unnamed one cannot be
told from the others. Part of the TSX accessibility set,
with component-roles and duplicate-labels; the same intent
as the Python registry's a11y_static leg, over TSX source
rather than served HTML. The component directories scanned
are project data:

  tools/gate/data/nav-form.json
  { "scopes": ["src/shell", "src/surfaces"] }

Defaults: src/shell, src/surfaces, src/components.

## denylist

Denylist scanner (Node twin of the Python registry's
denylist scanner): personal literals from an untracked
file. STARTER_DENYLIST_FILE wins, never falling back;
else the default under var/config/ applies when present.
No list, no findings; matching is the shared semantics:
a line matches when it contains a provisioned literal in
any case variant of either side. Scope, on the leg's
face: the whole tracked surface against the
personal-literal class only; the tracked-code class is
the programme_tokens leg's, and a clean result here is a
clean literal leg, never a clean tree.

## programme_tokens

Programme-token scanner (Node twin of the Python
registry's programme_tokens scanner): programme contract
tokens (env prefixes, input names, state homes) from an
untracked file. STARTER_PROGRAMME_TOKENS_FILE wins,
never falling back; else the default under var/config/
applies when present. No inventory, no findings; matching
is exact containment, never case-folded. Scope, on the
leg's face: the tracked text surface entire, against the
provisioned token inventory; combination content that
names no token is the census population's surface, not
this leg's.

## living_dates

Living-dates scanner (Node twin of the Python
registry's living_dates scanner): no dates in living
docs or comments. Dates as data pass — string literals,
fixtures, served values, and code inside a document;
config-file comments are in the population, archives
excluded by directory convention only.

## path_discipline

Path-discipline scanner (Node twin of the Python
registry's path_discipline scanner): path derivation
has one spine. Text-level scan in the Python form's
discipline: root climbs, cwd roots, hardcoded home
roots, and hardcoded PATH literals in shell outside
the paths spine are findings.

## portability

Portability scanner (Node twin of the Python registry's
portability scanner): tracked text resolves inside the
repo. No absolute or home-anchored paths, no specific
untracked plan files or dated memory logs, and no tracked
code naming another repository when a repo set is
provisioned as data.

## time_ownership

Time-ownership scanner (Node twin of the Python
registry's time_ownership scanner): one home owns
date/time derivation. Shape-based scan in the Python
form's discipline: a thin wrapper performing one
family's intent is a private copy. The family map is
data; extend it, not the rules.

## writer_uniqueness

Writer-uniqueness scanner (Node twin of the Python
registry's writer_uniqueness scanner): one homed
stage+rename writer. Shape-based scan in the Python
form's discipline: truncate-writes to state-shaped
paths and re-implemented stage+rename protocols
outside the writer home are findings.

# Gate base modules

## pyast

A small structural reader for Python source, shared by
the Node twins of the AST-shaped registry scanners
(time_ownership, writer_uniqueness) and by the comment
and docstring surfaces of living_dates. It tokenizes,
groups logical lines, builds the def/class block tree,
and extracts call sites and statement shapes. It is a
shape reader, not a Python interpreter: f-string
interiors are opaque string content, and decorator
expressions ride their def's header, as documented in
the fixtures README.
