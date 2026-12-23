# Node gate scanners

The gate's scanner modules under `tools/gate/scanners/`, one section
per scanner: its mechanism, its target-supplied data contract, and,
for scanners lifted or adapted from a programme gate, the adaptation
statement (what the generic form keeps, what it drops as domain).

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
