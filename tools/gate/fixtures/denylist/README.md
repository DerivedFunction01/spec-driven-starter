# Denylist fixtures

Staging: copy the tree, initialise git in the copy, stage
every file, and point the denylist environment variable
(the STARTER_DENYLIST_FILE convention) at the staged
copy's `list.txt`. The listed literal is invented for this
corpus; no real list is carried here.

## clean

No findings from either form: the list is provisioned and
no scanned file carries the literal.

## convicted

Two findings, both errors, identical from both forms:

- `denylist/personal` at note.md line 3
- `denylist/personal` at shouting.md line 3

The second file carries the literal in full capitals; the
match is case-insensitive in both forms, and the finding
withholds the matched content in both forms.
