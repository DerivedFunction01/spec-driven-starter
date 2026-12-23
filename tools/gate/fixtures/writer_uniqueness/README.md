# Writer-uniqueness fixtures

Staging: copy the tree and strip one trailing `.txt` from
each file name. No git state is needed; the rule walks
the tree.

## clean

No findings from either form. One module writes to a
plain non-state path; the other re-implements the staged
write at the path the rule's declaration data sanctions,
so its rows are declared and suppressed entire.

## convicted

Two findings, both errors, identical from both forms:

- `writer-uniqueness/truncate-write` at backend/services/trunc.py line 2
- `writer-uniqueness/partial-staged-write` at backend/services/staged.py line 7
