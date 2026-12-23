# Length fixtures

Staging: copy the tree, initialise git in the copy, stage
every file. The band tree needs a history: commit its file
at 600 lines first, then restore the staged 710-line
content into the working tree before running either form.

## clean

No findings from either form: a 12-line module.

## band

One finding, identical from both forms:
`length/band-growth` on mod.py, an error with no line
(file-level finding). The file stands in the creep band
and grew past its committed length.

## convicted

One finding, identical from both forms:
`length/file-length` on app.js, an error with no line
(file-level finding). The file stands over the line cap.
