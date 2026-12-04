# French and Portuguese Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pogg (V1 to V4) works in English, French and Brazilian Portuguese, including the words a child types and spells.

**Architecture:** One translation file per language (`dist/i18n/en.js`, `fr.js`, `pt.js`) holding flat dotted string keys, plus `dist/i18n/core.js` exposing `window.PoggI18n`. Static HTML text uses `data-i18n` attributes; scripts call `t(key, vars)`. Changing language stores `pogg-lang` and reloads. Action words and aliases live in the same dictionaries (`word.<action>`, `alias.<action>`) and one resolver accepts any language's word.

**Tech Stack:** Plain browser JavaScript (classic scripts, no build step), Node `assert` tests in `tests/` (run `node tests/verify.cjs` and `node tests/i18n.cjs`).

**Spec:** `docs/superpowers/specs/2026-12-02-i18n-french-portuguese-design.md`

## Global Constraints
- No build step and no dependencies; classic `<script>` files talking through `window.*`; `dist/i18n/core.js` must load before every other script in `index.html`, `v2.html`, `v3.html`, `v4.html`, then `en.js`, `fr.js`, `pt.js`.
- Portuguese is **Brazilian** (`pt`); European forms (e.g. *saltar*, *a chorar*) are accepted only as typed aliases.
- Language codes: `en`, `fr`, `pt`. Storage key `pogg-lang` (global, not per player; must not start with `pogg-v2-`). Default from `navigator.language`: `fr*` to `fr`, `pt*` to `pt`, otherwise `en`; unknown stored value falls back to the default.
- `t(key, vars)` falls back to English, then to the key itself; it never throws.
- Action keys (`skate`, `cry`...) never change; progress storage stays keyed by them.
- Every action word is one token: no spaces, no hyphens, no apostrophes; unique within its language; typeable after accent stripping. Child-friendly, simple words.
- A word or alias may not map to two different actions in any language (test enforces).
- Character names (Pogg, Milo, Luna, Pip, Ziggy) are not translated; their species text is. Text the child types is echoed unchanged. Default profile name "Player 1" stays stored but is displayed translated.
- Spell It levels come from the localized word's unaccented length: Easy 3 to 5, Normal 4 to 7, Hard 6 or more; at least 10 words per level per language.
- Do not commit to git unless the user asks; the "Commit" steps below apply only then.

## Review Focus
1. Typed input with capitals, accents, trailing spaces or punctuation (`SAUTÉ `, `Pleurer!`) resolves to the right action in every UI language; an English word typed in a French UI still works.
2. A missing translation key or a corrupt `pogg-lang` never breaks the page (falls back to English / default).
3. Longer French and Portuguese strings do not overflow the 88px rail labels, tab bar, buttons, speech bubble or Store cards.
4. Language change keeps stickers, favourites, coins, owned items and game bests (all keyed by action key or id).
5. Text built from pieces (sentences with the character name, counts such as "Round 3/8", dates) reads correctly in all three languages.

---

## File Structure
- Create `dist/i18n/core.js` (runtime), `dist/i18n/en.js`, `fr.js`, `pt.js` (text), `tests/i18n.cjs` (completeness, collisions, leftover-English scan, resolver).
- Modify: `index.html`, `v2.html`, `v3.html`, `v4.html` (scripts, `data-i18n`), `app.js`, `actions.js`, `adventures.js`, `more-adventures.js`, `animals.js`, `baby.js`, `emotions.js`, `backgrounds.js`, `characters.js`, `nav.js`, `sounds.js` (theme labels only), `v2.js`, `v3.js`, `v4.js`, `games.js`, `CLAUDE.md`.

---

### Task 1: i18n core and its tests

**Files:** Create `dist/i18n/core.js`, `dist/i18n/en.js`, `tests/i18n.cjs`.

**Interfaces:**
- Produces `window.PoggI18n` with: `languages: [['en','English'],['fr','Français'],['pt','Português']]`; `lang: 'en'|'fr'|'pt'`; `t(key: string, vars?: Record<string,string|number>): string` (replaces `{name}`); `normalize(s: string): string` (lowercase, strip diacritics via NFD, remove everything except `a-z0-9`); `word(actionKey: string): string` (display word, current language); `resolveWord(input: string): string|null` (action key); `setLang(code: string): void` (stores, reloads); `applyStatic(root?: ParentNode): void` (fills `data-i18n`, `data-i18n-attr`, sets `<html lang>`).
- Dictionaries: `window.POGG_I18N = { en: {...}, fr: {...}, pt: {...} }`, flat keys; action words are `word.<key>`, aliases `alias.<key>` (comma-separated).

- [ ] **Step 1: Write failing tests in `tests/i18n.cjs`** loading `core.js` and `en.js` into a `vm` context with a stub `localStorage`, `navigator`, `document`: `t('a.b')` returns the English value; `t('x', {name:'Pogg'})` replaces `{name}`; `t('missing.key')` returns `'missing.key'`; `normalize('  Sauté! ')` is `'saute'`; `lang` defaults to `fr` when `navigator.language='fr-CA'` and storage empty, `pt` for `pt-BR`, `en` for `de`, and `en` when storage holds `'xx'`; `resolveWord('SKATE ')` is `'skate'`.
- [ ] **Step 2: Run `node tests/i18n.cjs`; expect FAIL** (files missing).
- [ ] **Step 3: Implement `core.js`** to the interface above. Resolver builds a map from every language's `word.*` and `alias.*` (normalized) once, current language first, then English, then the rest; `en.js` starts with a handful of keys used by the tests plus `word.skate`.
- [ ] **Step 4: Run `node tests/i18n.cjs`; expect PASS.**
- [ ] **Step 5: Commit** (only if asked).

### Task 2: Wire the core into the four pages and add the language picker

**Files:** Modify `dist/index.html`, `v2.html`, `v3.html`, `v4.html`, `nav.js`, `v2.js`, `v4.js`.

**Interfaces:** Consumes `PoggI18n` (Task 1). Produces a picker: V1 header `<select id="langPick">`, V2/V3 settings popover row, V4 Settings drawer row; all call `PoggI18n.setLang`.

- [ ] **Step 1: Write the failing test** in `tests/i18n.cjs`: each of the four HTML files lists `i18n/core.js` before `actions.js` and includes `i18n/en.js`, `fr.js`, `pt.js` (create empty `fr.js`/`pt.js` registering `{}` now).
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Add the script tags** (version-query convention `?v=i18n-1`) and call `PoggI18n.applyStatic()` right after the language files load; add the picker control in the three places, preselecting the current language; selecting reloads via `setLang`.
- [ ] **Step 4: Run tests; load each page headless and confirm no console errors** (existing harness pattern in `CLAUDE.md`).
- [ ] **Step 5: Commit** (only if asked).

### Task 3: Completeness, collision and leftover-English tests (the safety net)

**Files:** Modify `tests/i18n.cjs`.

**Interfaces:** Consumes the three language files and every `dist/*.js`.

- [ ] **Step 1: Add tests (they pass trivially now, and guard every later task):** (a) `fr` and `pt` key sets equal `en`'s; (b) no empty values; (c) `{placeholders}` identical per key across languages; (d) every `word.<k>` single token with only letters; unique within a language; (e) no word or alias (normalized) maps to two actions across all languages; (f) every playable action key in `POGG_ACTIONS` plus `think` has `word.*` in all three; (g) Spell It level counts: at least 10 words per level per language using the length rule above; (h) leftover-English scan: no `en` value of 6+ characters appears as a quoted literal in any `dist/*.js` outside `dist/i18n/`.
- [ ] **Step 2: Run; expect (f) and (g) to FAIL until Task 4**, others pass.
- [ ] **Step 3: Commit** (only if asked).

### Task 4: Action words, aliases and resolver wiring

**Files:** Modify `i18n/en.js`, `fr.js`, `pt.js`, `app.js`, `games.js`, `v2.js`, `v3.js`.

**Interfaces:** Consumes `PoggI18n.word`, `resolveWord`. Replaces the `aliases` object and `resolve()` in `app.js`/`v2.js`/`v3.js` with `PoggI18n.resolveWord`.

- [ ] **Step 1: Failing tests:** `resolveWord('sauter')==='jump'` under fr; `resolveWord('pular')` and `resolveWord('saltar')` both `'jump'`; `resolveWord('jumping')==='jump'` everywhere; `word('cry')` is `'pleurer'` (fr) and `'chorar'` (pt); Task 3 (f) and (g) now pass.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Write `word.*` and `alias.*` for all 91 keys** in en, fr, pt (single tokens, unambiguous; keep every existing English alias in `alias.*`; add the European Portuguese forms as `pt` aliases).
- [ ] **Step 4: Replace uses:** typed-word resolution in `app.js` and `v2.js`/`v3.js` (`resolve`); card labels in `app.js`; `#actionWord` text (`premium.js` writes `key.toUpperCase()`, change it to `PoggI18n.word(key).toUpperCase()`); Guess the move choices, Feelings Detective choices, Memory Match faces, Copy Pogg tray, My Day cards, Spell It (tiles from the unaccented word, reveal shows the accented one), hint line, `v2.js` legend.
- [ ] **Step 5: Run `node tests/i18n.cjs` and `node tests/verify.cjs`; expect PASS.** Headless check: in fr, typing `SAUTÉ`+Enter in Spelling mode plays jump.
- [ ] **Step 6: Commit** (only if asked).

### Task 5: Action messages, scene labels, music labels, characters

**Files:** Modify `actions.js`, `adventures.js`, `more-adventures.js`, `animals.js`, `baby.js`, `emotions.js`, `backgrounds.js`, `characters.js`, `sounds.js`, and the three language files.

- [ ] **Step 1: Failing test:** every action has `msg.<key>` and every scene `label.<key>` in all languages; `t('msg.cry')` in fr is non-English; the leftover scan (Task 3 h) flags the old literals.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Move text to keys:** action `message` becomes `msg.<key>` (looked up with `t` at play time in `app.js`), `label` becomes `label.<key>`, music theme labels become `music.<theme>`, character `species` and aria/hero strings become `char.*` keys with `{name}`.
- [ ] **Step 4: Run both test files; expect PASS.**
- [ ] **Step 5: Commit** (only if asked).

### Task 6: Feelings, babies and silent-scene text

**Files:** Modify `v3.js` (`FEEL` table, feeling card, week strip), `app.js` (quiet badge, "No sound" mark), `v2.js` (legend), language files.

- [ ] **Step 1: Failing test:** each feeling has `feel.<k>.name`, `feel.<k>.body`, `feel.<k>.tip1..3` in all languages; the leftover scan covers `v3.js`.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Replace the `FEEL` literals with `t()` lookups** (name, body, three tips); translate card buttons, "Copy for a grown-up" text, summary sentence (uses `toLocaleDateString(PoggI18n.lang)`), and the silent-scene strings.
- [ ] **Step 4: Run tests; expect PASS.**
- [ ] **Step 5: Commit** (only if asked).

### Task 7: Games, Store, coins, daily challenge, stickers, profiles, movie maker

**Files:** Modify `games.js`, `v3.js`, `v2.js`, language files.

- [ ] **Step 1: Failing test:** key groups `game.*`, `store.*`, `item.<slot>.<id>` (accessory names), `coins.*`, `daily.*`, `sticker.*`, `profile.*`, `movie.*` exist in all languages; leftover scan passes for `games.js`.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Replace literals.** Accessory names come from `item.<slot>.<id>` (the `art` table keeps SVG and price only); routine names/steps, ranks and level names via keys; "Player 1" displayed through `t('profile.default')` while the stored name equals `Player 1`; counters use `{n}` placeholders.
- [ ] **Step 4: Run tests; expect PASS.**
- [ ] **Step 5: Commit** (only if asked).

### Task 8: Remaining screens

**Files:** Modify `index.html`, `v2.html`, `v3.html`, `v4.html` (`data-i18n` on every static text, placeholder and aria attribute), `app.js`, `v2.js`, `v3.js`, `v4.js`, `nav.js`.

- [ ] **Step 1: Failing test:** leftover scan extended to the four HTML files (visible text nodes and `placeholder`/`aria-label`/`title` values must be absent as English literals, except inside `i18n/`).
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Convert** hero text, instructions dialog, picker dialog, hints and tips, settings (V2 popover, V4 drawer), rail labels and titles, tab labels, version cards and descriptions, toasts, level-up banner, dialogs, calm mode, ranks.
- [ ] **Step 4: Run tests; expect PASS.**
- [ ] **Step 5: Commit** (only if asked).

### Task 9: Verification in every language, then docs

**Files:** Modify `CLAUDE.md`, `START-HERE.txt`.

- [ ] **Step 1: Headless pass per language (`en`, `fr`, `pt`) on V1 to V4:** pages load without script errors; picker changes language and reloads; typed word works; Spell It plays; a game round and the Store open; screenshots of V4 (Picture mode, Feelings card, Store, Games hub) checked for overflow of rail labels, tab bar, bubble and buttons; fix by shortening strings, not by shrinking layout.
- [ ] **Step 2: Persistence check:** play an action in `en`, switch to `fr`, confirm its sticker is still discovered and coins/owned items unchanged.
- [ ] **Step 3: Document** the i18n system in `CLAUDE.md` (files, key conventions, how to add a language or string, the tests) and add a language note to `START-HERE.txt`.
- [ ] **Step 4: Run `node tests/verify.cjs` and `node tests/i18n.cjs`; expect all PASS.**
- [ ] **Step 5: Commit** (only if asked).
