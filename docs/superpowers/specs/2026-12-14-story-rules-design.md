# Social stories: rules

**Why:** some rules matter for the child on any outing (don't talk to strangers, don't pet dogs). They are not a step of the flow, but a story must show the ones it needs while reading and on the printout.

**Decided with the parent:** one list of rules; each story picks the rules it needs from that list.

## Design
- **The list** = ready-made rules (in the language files, `rule.<id>`, each with an emoji) + rules the parent writes, saved per player in `pogg-v2-rules` as `{id:'c-…', text}` so they can be reused in other stories.
- **A story** keeps `rules: [id, …]` (ids from the list, in the order picked). Old stories have none.
- **Editor:** a 📋 Rules palette tab: every rule in the list as a toggle (on = used in this story), a box + Add button to write a new rule (added to the list and switched on for this story), and a ✕ on the parent's own rules to delete them from the list (and every story).
- **Shown:** a "My rules" strip under the picture in the editor and on every page in Read mode, and a "My rules" bar at the bottom of every printed sheet. Nothing shows when a story has no rules.
- Ready-made rules: hold my grown-up's hand, stay with my grown-up, don't talk to strangers, don't pet dogs, look before crossing, wear my seat belt, wait my turn, quiet voice, ask before touching, tell my grown-up if I need help.

## Approaches
- **One list, stories pick (chosen):** write a rule once, reuse it everywhere; each story stays focused.
- Rules per story only: simpler, but a custom rule has to be retyped in every story.
- One list shown in every story: no choosing, but a dentist story would show park rules.

## Left to the builder
Exact wording and emoji, strip styling, tests in `tests/stories.cjs` (rule keys in three languages, picking/removing ids).
