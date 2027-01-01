# Derived-value register: the starter programme

The starter programme's derived-value register, in the form `skills/review/spec_governance_and_hygiene/templates/derived_value_register.md` carries; that template states the field definitions and invariants, and this register carries only the programme's values under them. Covered surfaces, declared here as the programme's instance declaration for the reconciliation act: the starter's docs and records under `docs/`, the sync registry at `var/config/spec-sync.json`, and the instance files under `docs/instances/`. External documents: none standing.

First pass of record: cycle `reconciliation-pass-1`, fired by the landing that stood this register up. Second firing: cycle `reconciliation-pass-2`, the scriptable leg at the machinery-declaration landing, which recomputed DV-01, DV-02, DV-03, and DV-11 from their sources after that landing changed them. Every value below was re-derived from its named source by its named method in that pass; the duplication leg ran over the covered doc surfaces and stands at zero undeclared repeated blocks (the gate's restatement leg is its mechanism, read at the same landing). Face counts, computed from the rows: 11 rows; agrees 11; disagrees 0; never-recomputed 0. Sum check: 11 + 0 + 0 = 11.

| value_id | value_and_surfaces | source_of_truth | recompute_method | last_recomputed_cycle | last_outcome |
| --- | --- | --- | --- | --- | --- |
| DV-01 | Ruling count of the supervision corpus, 165; carried in the census record's counts table | The census record's ruling rows | Recount the census rows | reconciliation-pass-2 | agrees |
| DV-02 | Census class counts, 69 measure-carrying / 45 gate-carrying / 51 prose-only; carried in the census record's counts table | The census record's ruling rows | Recount the rows by their class cells; check the sum against DV-01 | reconciliation-pass-2 | agrees |
| DV-03 | Census applicability counts, 112 general / 53 apparatus-bound; carried in the census record's counts table and cycle note | The census record's ruling rows | Recount the rows by their applicability cells | reconciliation-pass-2 | agrees |
| DV-04 | Skill catalog count, 34; carried in this register only | The sync registry's `skill_catalog` | Count the catalog keys | reconciliation-pass-1 | agrees |
| DV-05 | Gate catalog count, 53; carried in this register only | The sync registry's `gate_catalog` | Count the catalog entries | reconciliation-pass-1 | agrees |
| DV-06 | Sync target count, 11; carried in this register only | The sync registry's `targets` | Count the target entries | reconciliation-pass-1 | agrees |
| DV-07 | Scan-state inventory, 6 modules, 0 never-scanned; carried in the scan-state record's prose | The scan-state record's rows | Recount the rows and the `never` cycles among them | reconciliation-pass-1 | agrees |
| DV-08 | Correction register accounting, 14 rows (13 implemented-unverified, 1 priced exception); carried on the register's face | The correction register's rows | Recount the rows by their state cells; check the sum | reconciliation-pass-1 | agrees |
| DV-09 | Probe-state population, 12 items; carried in the probe-state record's population note | The probe-state record's rows | Recount the table's rows | reconciliation-pass-1 | agrees |
| DV-10 | Instance declarations, 9 entries across 4 files; carried in this register only | The instance files under `docs/instances/` | Parse each file and count its entries | reconciliation-pass-1 | agrees |
| DV-11 | Promotion counter, 3; carried on the correction register's face | Landings on the starter's main since the register opened | Count the promotion commits since the register's opening landing, this landing included | reconciliation-pass-2 | agrees |
