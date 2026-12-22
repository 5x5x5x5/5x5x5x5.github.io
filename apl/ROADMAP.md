# APL, out loud — roadmap

Shipped (v1): the tutorial with a live engine. 23 runnable examples that pull in
the definitions they need, the Game of Life one-liner with a live 12×12 grid,
ngn/apl in a worker with a 5-second stop and replay of earlier assignments,
index origin 1.
Shipped (v2): the dock. Words to APL by voice or typing (one vocabulary drives
the converter, the backtick shortcuts, the symbol keys and the reference
table), Claude mode with the reader's own key and a check of each reply against
the engine, phone layout, settings dialog.
Shipped (v3): review against real Dyalog (TryAPL). Engine now agrees on
one-argument `↑` and `⊃`, negative bases (`¯2*2`), number display
(`1.2676506E30`), indexing a list (`10 20 30[2]`), two-function trains and
unclosed quotes. Run button no longer covers code on phones, voice survives a
quick stop and restart, Run results are announced to screen readers, the dock
is a labelled region, the embedded font covers `∞ ⍝ λ …`.
Shipped (v4): a sibling page, "APL, off the chain" (`../apl-off-the-chain/`),
which types the same tutorial by whole-body pose. It is built from this page:
its build script copies the engine, the typeface, the tutorial text and the
regions of script marked `@share:` … `@end:` from `index.html`, so fix those
here and rebuild there. Two more engine fixes came out of it: a function used
without its left argument (`∧5`) and an operator with no function to work on
(`/5`, `2¨3`) are plain syntax errors instead of internal ones.

Not yet built, roughly in priority order, with who each one is for:

1. **Speak the tutorial's own names (voice users).** The converter passes only
   single letters, so `prices`, `temps`, `nums`, `grid` and `life` are struck
   out and nobody can say "life grid". Let through any name the session has
   defined, and any word that comes before "assign". Also accept typed `3+4`
   without spaces in Names mode (today only `3 + 4` converts).
2. **Runnable Life walkthrough (learners).** The seven steps are prose; only the
   finished line runs. Make each step runnable on a small grid (`⊂g`, then
   `¯1 0 1∘.⌽⊂g`, and so on) so the nine shifted copies and the neighbour
   counts can be seen.
3. **Exercises and plain errors (learners).** The dock is there but the text
   never asks the reader to write an expression. Add a few "your turn" prompts
   that check the answer. Put one plain sentence under bare errors such as
   LENGTH ERROR.
4. **A dock that gets out of the way (phone readers).** It takes a third of the
   screen closed, about 60% open and about 93% in landscape. Add a collapse
   control. The one-liner is 52 characters, so it scrolls sideways on a phone.
5. **Speak the answers (blind and low-vision readers, and everyone learning the
   names).** The page listens but never talks. `glossAPL` already turns APL into
   words for Claude replies; read results and expressions aloud with speech
   synthesis. Give the Life grid a text state (generation, live cells).
6. **Claude mode upkeep (readers with an API key).** The default model is one
   generation behind the current one, and the list of models that get the
   effort and refusal-fallback settings does not include the current
   generation, so those run without the fallback. Both need a live call with a
   real key before they change.
7. **Other voices and keyboards.** Recognition is fixed to US English. The
   backtick prefix does not work where backtick is a dead key, or on phone
   keyboards (the symbol keys cover that). Likely mishearings such as "row" for
   rho have not been collected from a real recogniser.
8. **Keep the checks.** The review ran about a dozen Playwright scripts and a
   comparison against TryAPL; they are not in the repository. Commit them as a
   small suite if the page keeps changing. (The sibling page keeps its own in
   `../apl-off-the-chain/tools/`.)

Engine differences from Dyalog that were left alone: `0÷0` is an error here
(Dyalog gives 1); `x+←1` and unparenthesised `a b←1 2` are not supported; only
the last of several `⋄` statements prints; a bare function prints `λ`; trains
of four functions and operator chains such as `+/∘⍳` do not parse as Dyalog
does; a name cannot change from a value to a function.

Not yet tested: a real speech recogniser (a scripted stand-in was used), a
successful Claude call (only a deliberately bad key, which reached the API and
gave the right message), Safari, Firefox, real phones and a real screen reader.
