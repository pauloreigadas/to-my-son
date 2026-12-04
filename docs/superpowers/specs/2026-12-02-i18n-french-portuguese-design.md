# Pogg: French and Portuguese support (design)

Date: 2026-12-02. Status: awaiting the user's approval. Portuguese = Brazilian (user-confirmed).

## Intent and why
Pogg is a children's word-action game (static site in `dist/`, four front-ends V1 to V4, no build step). The user's son uses it, and the family wants it in **French and Portuguese** as well as English. The words the child types and spells are part of the learning, so those must be translated too, not just the buttons.

## Goals
1. A language picker (English / Français / Português) that changes **every visible text** in V1, V2, V3 and V4: static page text, action messages, scene labels, feelings and coping tips, games, Store item names, coins explanation, buttons, hints, toasts, tooltips and aria labels.
2. **Typed words are translated.** In French the child types SAUTER; in Portuguese PULAR. Spelling mode accepts a word from *any* language (English always works) and plays the matching action. Spell It uses the chosen language's word.
3. Picture cards, the action-name chip, Guess the move choices, Memory Match cards, Copy Pogg tray and Spell It show the **current language's** word for each action.
4. The choice is remembered per browser and defaults from the browser language (fr* -> French, pt* -> Portuguese, otherwise English).
5. Missing translations can never ship silently: a Node test fails if French or Portuguese lack a key English has.

## Non-goals
Other languages, right-to-left layout, voice input, translating the Pogg artwork or the generated sounds (voices are invented syllables and work in any language), translating `CLAUDE.md` or other developer docs, per-player language.

## Anti-goals (a failure even if it "works")
A screen that mixes languages after switching; a Spell It word the child cannot type with a normal keyboard; two actions sharing the same word in one language; progress lost on language change.

## Constraints
- No build step, no dependencies; classic `<script>` files communicating through `window.*`; load order matters (see `CLAUDE.md`).
- Progress is stored by action key (`skate`, `cry`...), which stays language-independent, so stickers, favourites, owned items and games data survive a language change.
- `v2.html`, `v3.html` and `v4.html` are static copies of `index.html` plus extra scripts, so static text exists in four files.
- All text is currently hard-coded English spread over about a dozen scripts: `index.html` (and its copies), `app.js`, `actions.js` (messages), `adventures.js`, `more-adventures.js`, `animals.js`, `baby.js`, `emotions.js`, `backgrounds.js` (scene labels), `characters.js`, `nav.js`, `sounds.js` (music theme labels), `v2.js`, `v3.js`, `v4.js`, `games.js`.

## Approaches considered
- **A. One translation file per language plus a `t(key)` helper (chosen).** Reliable, testable for completeness, handles text built from pieces. Cost: touches most files.
- B. Replace English text found on screen at runtime. Fragile, cannot handle composed sentences, cannot translate typed words or games. Rejected.
- C. A separate copy of every page per language. Triples every future change. Rejected.

The user chose **A**. Changing language **reloads the page** (simplest and safest; no live re-render of dynamic screens).

## Design
**Files.** `dist/i18n/en.js`, `fr.js`, `pt.js` (Brazilian Portuguese), plus `dist/i18n/core.js` loaded **first** by every page. Each language file registers `window.POGG_I18N.<lang> = {...}` with flat string keys (e.g. `ui.settings.volume`, `feel.sad.body`). Core exposes `window.PoggI18n` with `lang`, `t(key, vars)` (supports `{name}` placeholders, falls back to English, then to the key), `setLang(code)` (stores `pogg-lang`, reloads), `applyStatic()`.

**Static HTML.** Elements carry `data-i18n="key"` (text), `data-i18n-attr="placeholder:key,aria-label:key"` (attributes). `applyStatic()` runs once the language file is loaded, before the app scripts run. `<html lang>` is set.

**Dynamic text.** Every hard-coded string in the scripts becomes `t('key')`. Data tables (actions, labels, feelings, items, routines) keep their structure but reference keys instead of literals.

**Action words.** Each language file has `words`: `{skate:'patinar', ...}`, one single-token word per action (no spaces; hyphens avoided), unique within the language, typeable on a normal keyboard (accents allowed in display). `aliases` per language map extra typed forms (e.g. `crying`, `chorando`, `pleurer`) to action keys. A shared resolver normalises input (lowercase, strip accents and punctuation) and looks it up in **all languages' words and aliases**, so English always works. `PoggI18n.word(key)` returns the display word for the current language.

**Spell It.** Tiles use the unaccented letters of the current-language word; the reveal shows the accented spelling. Hint and keyboard entry work on the unaccented letters.

**Language picker.** In V4 Settings and the V2/V3 settings popover, and a small selector in V1's header. Same control everywhere, powered by `PoggI18n`.

**Dates and numbers.** `toLocaleDateString` uses the chosen language code.

**Completeness test.** `tests/verify.cjs` loads the three language files and fails if keys differ, a value is empty, `{placeholders}` differ, a language has duplicate words, a word contains a space, or an alias collides with another action's word.

**Quality.** I write the French and Brazilian Portuguese text. Child-facing feelings and coping wording is simple and literal. A native speaker's review of the feelings text is recommended after delivery.

## Left to the builder
Key naming scheme; exact word choices per language (single token, child-friendly); how to chunk the work file by file; wording of every string; how `core.js` is injected into the four HTML files; handling of text built from pieces.

## Order of work
1. Core, picker, test harness, English extraction (no visible change).
2. Action words, aliases, resolver, cards, Spell It.
3. Feelings, games, Store, coins, daily challenge, stickers.
4. Remaining screens (V1 to V4 static text, settings, hints, toasts).
5. French and Portuguese filled in, test green, visual check of each language in V1 to V4.

## Calls made while writing the design (builder check; the author's choices, not the user's)
1. **Spell It levels** are recomputed from the *localized* word's length (unaccented letters): Easy 3 to 5, Normal 4 to 7, Hard 6 or more. The test requires at least 10 words per level in every language so no level is empty.
2. **Typed-word collisions.** Resolution order: current language, then English, then the other language. The test **fails on any collision** (a word or alias that maps to a different action in any language), so words are chosen to be unambiguous; "English always works" then holds without conflict.
3. **Leftover English is caught by a scan.** Because all English text moves into `i18n/en.js`, a test fails if any English value (6 or more characters) still appears as a literal in a script outside `dist/i18n/`. This is on top of the visual check in step 5.
4. **Character data.** Character names (Pogg, Milo, Luna, Pip, Ziggy) are proper names and stay; their species descriptions are translated. The default profile name "Player 1" stays as stored but is *displayed* translated (Joueur 1 / Jogador 1) while it equals the default. Text the child types is echoed unchanged.
5. **Aliases** are a short, hand-written list per language: common synonyms and the -ing/plural style forms a child would try (about 3 per action at most). No conjugation engine, no fuzzy matching.
6. **Portuguese variant: Brazilian (confirmed by the user).** Words from European Portuguese (for example *saltar*, *a chorar*) are accepted as aliases when typed.
