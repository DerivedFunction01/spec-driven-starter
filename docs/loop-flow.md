# Loop flow

One standing loop stands in this repo: the spec seat's landing loop. Its governing surfaces are `docs/repo-layout.md` for the carriage it applies and the sync registry at `var/config/spec-sync.json` for the targets it reads.

## The landing loop

```mermaid
flowchart TD
    A[Commission or defect report arrives] --> B[Author or cure in the starter tree]
    B --> C{Gate reads clean}
    C -- no --> B
    C -- yes --> D[Commit and push the starter]
    D --> E[Sync every affected target in the same act]
    E --> F[Full-registry audit reads zero problems]
    F -- no --> B
    F -- yes --> G[Close: report the landing and its reads]
```
