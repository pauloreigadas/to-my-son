# Story Rules Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One list of rules (ready-made + the parent's own); each social story picks the rules it needs; they show in the editor, Read mode and every printed sheet.

**Architecture:** Pure data/helpers in the top (DOM-free) part of `dist/stories.js`, tested by `tests/stories.cjs`; UI in the page part of the same file; styles in `dist/stories.css`; texts in the three language files.

**Tech Stack:** plain browser JS (classic script, `window.*` globals), Node `assert` tests, no build.

**Spec:** `docs/superpowers/specs/2026-12-14-story-rules-design.md`

## Global Constraints
- No display text in code: every string via `PoggI18n.t`, keys added to `en.js`, `fr.js`, `pt.js` (`tests/i18n.cjs` checks parity and no English in `dist/*.js`).
- Own rules saved per player in `pogg-v2-rules` (the `pogg-v2-` prefix makes `profiles.js` scope it per player); a story keeps `rules: [id, …]`.
- Ready-made ids: `hand, stay, strangers, dogs, road, seatbelt, wait, quiet, touch, help`.
- Nothing shows when a story has no rules; old stories (no `rules` field) work unchanged.

## Review Focus
- A story whose rule id was deleted from the list (own rule removed): it must silently drop, not show an empty chip. → `ruleList` test in Task 1.
- Old saved story without `rules`: editor, reader and print must not throw. → `ruleList(undefined…)` test in Task 1.
- Custom rule text with `<`, `"` or `&`: must show as text, not markup. → escape with `esc()` in Task 2, checked in the Task 2 screenshot step.
- Blank or whitespace-only custom rule: Add does nothing.→ `addOwn` test in Task 1.
- Many rules on the print: the sheet still prints 6 steps + the rules bar on one landscape page. → Task 2 PDF page-count check with 5 rules.

---

### Task 1: Rule data and helpers

**Files:**
- Modify: `dist/stories.js` (pure part, export on `window.PoggStories`)
- Modify: `dist/i18n/en.js`, `fr.js`, `pt.js`
- Test: `tests/stories.cjs`

**Interfaces:**
- Produces: `PoggStories.RULES` (`{id: emoji}` for the ten ready-made ids); `ruleList(ids, own, t)` → `[{id, icon, text, own}]` for the ids that still exist, in order (`ids` may be undefined); `addOwn(own, text)` → new own rule `{id: 'c-' + uid, text}` or `null` for blank text; keys `rule.<id>` added to `keys()`.
- i18n keys: `rule.<id>` ×10, `st.tab.rules`, `st.rules` ("My rules"), `st.ruleshint`, `st.ruleadd`, `st.rulenew` (placeholder), `st.ruledel`.

- [ ] **Step 1: Write the failing tests** in `tests/stories.cjs`:
```js
const own = [{id: 'c-1', text: 'I keep my shoes on.'}];
assert.deepEqual(S.ruleList(['dogs', 'gone', 'c-1'], own, t).map(r => r.text), [L.en['rule.dogs'], 'I keep my shoes on.']);
assert.equal(S.ruleList(undefined, own, t).length, 0);
assert.equal(S.addOwn(own, '   '), null);
assert(S.addOwn(own, ' Hi ').id.startsWith('c-') && S.addOwn(own, ' Hi ').text === 'Hi');
```
- [ ] **Step 2:** `node tests/stories.cjs` → FAIL (`S.ruleList is not a function`).
- [ ] **Step 3:** implement `RULES`, `ruleList`, `addOwn`, add `rule.<id>` to `keys()`; add all keys to the three language files.
- [ ] **Step 4:** `node tests/stories.cjs && node tests/i18n.cjs` → all PASS.

### Task 2: Rules tab, strips and print bar

**Files:**
- Modify: `dist/stories.js` (page part), `dist/stories.css`, `CLAUDE.md` (stories section)

**Interfaces:**
- Consumes: `ruleList`, `addOwn`, `RULES` from Task 1.
- Produces: `rulesBar(story)` → `''` or `<div class="st-rules"><b>My rules</b><ul><li><i>🐕</i>text</li>…</ul></div>`.

- [ ] **Step 1:** load/save the own list (`pogg-v2-rules`, same try/catch as stories); add `rules` to the palette tabs; when `tab === 'rules'`, `drawPalette` renders the hint, one toggle button per rule (`aria-pressed`, tap toggles the id in `editing.rules`), ✕ on own rules (confirm, remove from the list and from every story), and an input + Add (`addOwn`, push to list, switch on, Enter also adds).
- [ ] **Step 2:** show `rulesBar(editing)` under the stage (redrawn on change), under the words in Read mode pages, and at the bottom of every printed `.pp.flow` sheet.
- [ ] **Step 3:** styles: chips row on screen; print bar with `print-color-adjust:exact`.
- [ ] **Step 4:** screenshot the editor Rules tab with a custom rule `<b>"Tom & me"</b>` (shows as literal text), and print a 6-page story with 5 rules to PDF: exactly 1 page.
- [ ] **Step 5:** all eight test files pass; update CLAUDE.md stories section.
