# Loop flow

One standing loop stands in this repo: the spec seat's landing loop. Its governing surfaces are `docs/repo-layout.md` for the carriage it applies and the sync registry at `var/config/spec-sync.json` for the targets it reads. Its design record stands at `docs/loop-design-record.md`; the roles it names stand in `docs/roles.md`.

## The landing loop

```mermaid
flowchart TD
    A[Commission or defect report arrives] --> B[Author or cure in the starter tree]
    B --> C{Gate reads clean}
    C -- no --> B
    C -- yes --> D{Challenge stage due}
    D -- yes --> E[Challenger pass over the promoted baselines: verdict artifact on record]
    E -- verdict blocks --> B
    E -- verdict stands --> F[Commit and push the starter]
    D -- no --> F
    F --> G[Sync every affected target in the same act]
    G --> H[Full-registry audit reads zero problems]
    H -- no --> B
    H -- yes --> I[Close: report the landing and its reads; increment the promotion counter]
```

## The challenge stage and its firing rule

The challenge stage is due when the correction register's promotion counter reaches the declared cadence (every 4th promotion), or while the probe-state record holds a closed item never probed past one cycle. It is fired by the loop itself at the due round's open, not by an external commission. Every third challenge cycle also fires a breadth audit and a gap-detection pass over the starter; their artifacts are the receipts the challenger's verdict prices. A promotion that closes while the stage stands due and unfired is visibly incomplete: the close report names the missing verdict artifact as an open item, and the register takes a row for the miss.

## The reconciliation trigger

The reconciliation pass (`spec_governance_and_hygiene` step 11, over the derived-value register at `docs/records/derived-values.md`) fires on two triggers, neither of them a reader's notice: every landing that carries derived values closes with the pass's scriptable leg over the register (the registered counts and pointers recomputed from their sources), and the full pass (recompute, cross-read, duplication census) runs at every challenge cycle, as the third receipt the challenger's verdict prices. The register's face counts are recomputed at every firing; a disagreement stands as a register row, not as a correction made silently in passing.
