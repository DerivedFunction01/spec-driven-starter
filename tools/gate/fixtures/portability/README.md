# Portability fixtures

Staging: copy the tree, initialise git in the copy, stage
every file. The reposet tree resolves its repo set from
its own `var/config/repo-set.txt`; no environment variable
is set for these runs.

## clean

No findings from either form. A note with relative
references and a Python module holding a relative path
constant.

## convicted

Five findings, all errors, identical from both forms:

- `portability/abs-path` at abs.md line 3
- `portability/abs-path` at drive.md line 3
- `portability/home-path` at tilde.md line 3
- `portability/untracked-ref` at memory.md line 3
- `portability/untracked-ref` at plan.md line 3

## reposet

One finding, an error, identical from both forms:
`portability/external-repo-ref` at tool.py line 1, naming
the first repo in the tree's provisioned set. The note
file's mention of the second repo returns no finding from
either form.
