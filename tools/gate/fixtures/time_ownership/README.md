# Time-ownership fixtures

Staging: copy the tree and strip one trailing `.txt` from
each file name. No git state is needed; the rule walks
the tree.

## clean

No findings from either form. The parse helper stands at
the family home path the rule carries as data, and the
consumer module mixes parsing with other work, which is
not a family copy.

## convicted

Four findings, all errors, identical from both forms:

- `time-ownership/parse-copy` at backend/services/stamps.py line 4
- `time-ownership/foreign-machinery` at backend/services/mach.py line 1
- `time-ownership/format-copy` at backend/services/day.py line 1
- `time-ownership/instant-slice` at backend/services/day.py line 2
