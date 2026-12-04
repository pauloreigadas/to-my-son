# French + Portuguese (Brazil) support: where we are

Last updated: 2026-12-03. STATUS: implementation complete (Tasks 1-9). Only the optional fresh-eyes review and a git commit remain.
Ledger with rulings: `.superpowers/sdd/2026-12-02-i18n-french-portuguese/progress.md`.

## How it works
- `dist/i18n/core.js` (`window.PoggI18n`: `t(key, vars)`, `word(action)`, `resolveWord(typed)`, `normalize`, `setLang`, `applyStatic`) plus `en.js`, `fr.js`, `pt.js` (flat dotted keys) and `picker.js` (language `<select>` on all four pages).
- Language is stored in `pogg-lang`; switching reloads the page. English words always still work when typing.
- Tests: `node tests/verify.cjs` (10 PASS) and `node tests/i18n.cjs` (all PASS: key parity, placeholders, word collisions, resolver, no English left in scripts).
- Helper to list leftover English: see the leftover scan in `tests/i18n.cjs`.

## Done
- Tasks 1-4: core, pages, safety-net tests, the 91 action words and aliases in 3 languages (typed words and Spell It work in FR/PT, accents optional).
- Task 5: action messages, scene labels, music labels, character names/species/greetings.
- Task 6: feelings card (names, body cues, tips, week strip, copy text), silent-scene text, card legend.
- Task 7 (code side): Games hub and all 6 games, Store and item names, coins info, movie maker, players (default "Player N" is translated; old "Player 1" saves migrate), ranks, stickers, daily challenge, story mode, V2 settings, V4 rail/drawers/settings, version switcher.

## Still to do
1. Task 8: static HTML text in `index.html`, `v2.html`, `v3.html`, `v4.html` (headings, buttons, help dialog, placeholders) via `data-i18n` / `data-i18n-attr`; extend the leftover scan to HTML. Check `app.js` help text and `#hint`.
2. Task 9: open every page in FR and PT (headless screenshots) and look for text overflow (rail labels, tab bar, bubbles, buttons, game cards); confirm progress survives a language change; check Spell It level sizes (>= 10 words per level) in both languages.
3. Update `CLAUDE.md` (i18n section: how to add a string/language, load order, the test) and `START-HERE.txt`.
4. Bump the `?v=` cache tags once more, run both tests, then a final whole-branch review.
5. Nothing is committed to git yet (you asked to commit only when you say so).

## Rulings so far (details in the ledger)
- Brazilian Portuguese; European forms (`saltar`, `a chorar`) accepted as aliases.
- `tests/verify.cjs` no longer requires `action.message` (moved to the language files).
- Leftover-English scan: single words only count when they stand alone in quotes (otherwise they match code and comments); phrases match anywhere.
- Old saved player name "Player 1" is treated as "no name chosen" and shown as "Joueur 1" / "Jogador 1".
