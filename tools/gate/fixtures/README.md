# Gate fixture corpus

Shared fixture trees for the gate's twin rule forms: each
rule here exists as a Python scanner in the backend
registry and as a Node scanner under `tools/gate/scanners/`,
and the equivalence check runs both forms over these trees
and fails on any verdict disagreement. A verdict is the set
of (rule, path, line, severity) findings a form returns for
a tree.

## Layout

One directory per rule, one `tree/` per variant inside it,
and a README per rule stating each tree's verified verdict:
the findings both forms return, established by running both
forms over staged copies of the trees. A clean tree returns
no findings from either form; a convicted tree returns
exactly the findings its rule README lists.

## Staging

Copy a tree to a scratch directory before running either
form over it; never run a form over the corpus in place.

- The portability, denylist, living-dates, and length rules
  read a tracked population: initialise a git repository in
  the copy and stage every file (`git add -A`) first. The
  length band tree needs one more step, in its rule README.
- The time-ownership, writer-uniqueness, and
  path-discipline rules walk the tree, and their fixture
  sources are stored with one extra `.txt` suffix so the
  corpus stays inert in whole-tree walks. Strip exactly
  one trailing `.txt` from each file name while staging.
- The denylist trees carry their own list file: point the
  denylist environment variable (the STARTER_DENYLIST_FILE
  convention both forms read) at the staged copy's
  `list.txt` for the run. The literal in it is invented.

## Whole-tree standing

The corpus is inert while untracked: the tracked-population
rules cannot see it, and the walk-population rules see only
the `.txt`-suffixed sources, which their suffix filters
skip. Once the corpus is tracked, the tracked-population
rules see the natural-suffix fixtures and convict the
convicted trees by design. Excluding this corpus directory
from those populations, the way the registry's own test
trees are excluded, belongs to the landing that tracks the
corpus; neither twin carries the exclusion, so the twins
stay in parity either way.

## Known twin divergences

Verdict sets matched on every tree in this corpus and on
the starter tree itself. The ports are structural, not
byte-level, and four approximations are recorded:

- Denylist case matching folds case with the JavaScript
  lowercase operation where the Python form case-folds; the
  two differ on a small set of characters (the sharp-s
  class). No corpus literal exercises the difference.
- The portability word-boundary class is the Unicode
  letter/mark/number/connector approximation of the Python
  form's word character.
- Python string interiors (f-string expression parts) are
  opaque to the Node structural reader; the Python form's
  syntax tree sees calls inside them.
- Decorator expressions ride their definition's header in
  the Node reader, where the Python form attributes them
  to the enclosing scope.
