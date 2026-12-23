# Path-discipline fixtures

Staging: copy the tree, strip one trailing `.txt` from
each file name, initialise git in the copy, and stage
every file (the shell population is tracked; the Python
population walks).

## clean

No findings from either form. The climb stands inside
the paths spine module itself, a second module reaches
the root through a declared spine reference on the
preceding line, and the shell script augments the
inherited path instead of replacing it.

## convicted

Four findings, all errors, identical from both forms:

- `path-discipline/root-climb` at backend/services/model.py line 3
- `path-discipline/cwd-root` at backend/services/cwd.py line 3
- `path-discipline/hardcoded-root` at backend/services/root.py line 1
- `path-discipline/hardcoded-path` at ops/serve.sh line 2
