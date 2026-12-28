# Agent entry point

Read in order: `SPEC.md` (index only), your track's files under
`spec/`, `API.md` (the only backend/frontend seam), then
`docs/method/fundamentals.md`. The method itself is `docs/method/method.md`.
When `SPEC.md` declares `Mode: conversion`, read
`docs/method/conversion.md` after the spec files, before code.

This file is the repo's one instruction source. Any other
harness's file (a bridge file, an editor-rules entry) is a
thin pointer to this file, never a copy of its content.

Hard rules:

- No application code before the spec gate for its track is ruled.
- Two tracks, one seam. Neither track imports the other's code.
  The backend owns derivations, status semantics, and label
  mappings, served display-ready; the frontend renders and may
  only do arithmetic over served data.
- Layers import downward only: apps -> services -> infra/domain
  -> foundation. Foundation imports nothing internal. Domain is
  pure: no I/O, no environment, no clock.
- Settings seam: only `backend/foundation/settings.py` reads the
  environment. Everything else receives values.
- No reexports, no shims. Import from the leaf module.
- Runtime state lives under `var/` and is never tracked.
- Harness connector: venue-side work reaches the home
  deployment only through `connector/client.py` (setup:
  `harness/connector-setup.md`). Calls are caller-attributed
  or refused, and no authority crosses the connector — it
  never approves a permission.
- Gate before landing: `python3 check.py` green (ruff format+lint, policy scanners, tests); on a project whose flavor carries the Node gate, `node tools/gate/check.mjs` green as well. Never invent a command for this file.
- Living docs stay current in the same act: a landing that changes a fact a doc in `docs/registers/doc-register.md` states updates that doc before it lands.
