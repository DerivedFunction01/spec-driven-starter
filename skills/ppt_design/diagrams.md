# Diagrams

Diagram rules for the ppt_design skill. `SKILL.md` §11 holds the binding summary; this file holds the full rules.

## Diagrams

- Declare the deck's diagram element ceiling in the plan before building. A diagram carries at most that many elements. The ceiling's number is a plan determination, set per deck, never a constant of this skill.

- A diagram that would exceed the ceiling decomposes into a summary diagram plus detail diagrams, or splits across slides in the split-pair form. It never compresses to fit.

- Never scale a diagram down to fit a slide. When a diagram does not fit at the profile's type floors, split it across slides, or collapse groups of steps into one high-level node with the detail on its own slide, in that order. A global scale-down that takes labels toward or below the floor is a defect.

- Keep nodes of the same type inside one diagram at one size and one label size. A size difference inside a diagram is lawful only as a declared importance signal, or as upward-only expansion where a label cannot fit at the standard size after the label itself has been shortened. Spare room is never a reason for a bigger node.

- Between diagrams, size steps are permitted only as a theme-declared scale, bounded below by the profile's type floors and above by a ceiling the theme states. A size formula computed from node counts or label lengths is never a rule of a build.

- Write node labels as brief verb-first phrases. Phrase a decision node as a question, and label every decision exit with its answer. Achieve fit by shortening the label, never by growing the box past the diagram's standard size or shrinking the type.

- Read every diagram in exactly one direction, top to bottom or left to right, with the start at the origin corner. Spend layout effort in this priority order: eliminate connector crossings first, then bends, then asymmetry. Grid-snapping is neatness, not comprehension, and never justifies a crossing.

- Let the shape vocabulary bind. A diagram that uses the flowchart vocabulary takes its semantics with it, under ISO 5807: terminator only for start and end, rectangle for process, diamond only for a decision stated as a question with one labelled exit per answer, parallelogram for input and output. A semantic shape used decoratively, or a new shape invented for a new step type inside that vocabulary, is a defect. Declare one shape vocabulary per deck. Shapes from outside the declared vocabulary are lawful only as that declared vocabulary, applied consistently. A graphic that is not a flowchart is not bound, but borrowing its shapes borrows the meanings.

- Make differentiation decisive or absent. Where steps or elements are differentiated, the treatments must be clearly different. A slightly different weight, size, or shade reads as an error and creates no ranking. Merge near-duplicate treatments or push them apart. Subtle differentiation is a defect, not refinement.

- Let spacing carry grouping inside a grouped diagram before any container does. The gap within a group is clearly smaller than the gap between groups, about 2 to 1 as the usable default, and a ratio near 1.2 to 1 does not group. Add a border or band only where spacing alone cannot carry the grouping. This rule binds inside a grouped diagram, and the layout rule's one gap size binds between layout blocks, so the two do not conflict.

