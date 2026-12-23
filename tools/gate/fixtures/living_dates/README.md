# Living-dates fixtures

Staging: copy the tree, initialise git in the copy, stage
every file.

## clean

No findings from either form. The tree exercises the
standing exemptions: a date inside a code span and a
fenced block in prose, dates as string data in Python,
TypeScript, and a fixture-data module, a quoted date
before a config comment, and a dated run log under a
date-named directory, which the archive exclusion covers.

## convicted

Six findings, all errors, identical from both forms:

- `living-dates/iso-date` at app.ts line 1
- `living-dates/iso-date` at comment.py line 1
- `living-dates/iso-date` at config.toml line 1
- `living-dates/iso-date` at docstring.py line 3
- `living-dates/iso-date` at note.md line 5
- `living-dates/month-date` at note.md line 3
