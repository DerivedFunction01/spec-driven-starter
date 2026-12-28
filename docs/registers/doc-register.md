# Doc register

Every living document in this repo, what it states facts about, and the source that owns those facts. A living doc states the present and is updated in place; a record is dated evidence and is never updated — a later record supersedes it.

## The currency rule

A landing that changes a fact a living doc states updates that doc in the same act. Before landing, the landing's author checks this register for the docs whose stated facts the change touches; a change whose docs are not updated in its act is unfinished. A doc whose owning source has moved and whose text has not is stale on detection, and curing it is the detecting landing's work or a named follow-up in the same report — never a silent carry.

## The register

| Doc | States facts about | Owned by |
|---|---|---|
| `AGENTS.md` | The repo's reading order and hard rules | The tree it describes — the paths, seams, and gate it names |
| `SPEC.md`, `API.md`, `README.md` | The kit's index, its one seam, its entry summary | The kit's current shape |
| `docs/method/fundamentals.md` | The method's foundations | The method's own development, in `docs/method/method.md` |
| `docs/method/method.md` | The working method entire | Practice as it is adopted and ruled |
| `docs/checks.md` | The gate: scanners, their rules, the check contract | `check.py` and the scanner code — the code owns the facts, the doc states them |
| `docs/supervision-rules.md` | Supervision: staffing, gates, venues, estimates, the stop classes | Rulings as they land; the one corpus doc carried by the sync |
| `docs/supervision-rules-fragment.md` | The fragment form of the supervision text | `docs/supervision-rules.md` |
| `docs/registers/review-family-census.md` | The review family's duty coverage: owner, work type, instrument per duty | The review family's skills, per the census's own maintenance rule |
| `docs/records/specimen-apps.md` | The specimen register: shipped products usable as design references | Actual use as a reference, per the register's own discipline |
| `docs/method/primitives.md`, `docs/method/web-stack-standards.md`, `docs/study-rounds.md`, `docs/method/mockup-approval.md`, `docs/method/conversion.md` | The kit's component, stack, study, approval, and conversion standards | The kit material each governs |
| `docs/registers/file-registry.md` | The file-registry contract's full text | The contract stamped in `SPEC.md` |
| `docs/estimate-evidence-register.md` | The evidence behind stated estimates | The measurements it records, refreshed when their subject is re-measured |
| `docs/repo-layout.md` | The canonical repo layout: skills, docs, and scanners form, carriage derivation, and the adoption form | The sync registry and the sync tooling — the machinery that applies the layout |

## Records, not living docs

`docs/records/ai-slop-critic-dossier.md` is a dated research record: it stands as written, and later work cites or supersedes it rather than editing it. Research reports live in the workspace research archive under the same rule.
