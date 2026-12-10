# Action Groups and the Actions Panel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (the user chose inline "native" execution). Steps use checkbox syntax.

**Goal:** A V4 side-bar "Actions" panel to switch the original-44 (Classic), themed groups of 3-5 actions, and single actions on or off; unbought bundle actions are disabled; every feature follows.

**Architecture:** The state is one per-player list of enabled action keys. `groups.js` holds the group data and a pure helper (`PoggGroups`) for the all/some/none state, toggling with a minimum, and the first-run/migration list. `v2.js` builds `PoggV2.playable` from free + owned-bundle actions filtered by that list (replacing the Classic/All switch), so cards, RANDOM, daily goals, stickers, games and movies follow as they already read `playable`. `v4.js` adds the drawer.

**Tech Stack:** plain browser scripts, Node `assert` tests, headless Chrome checks.

**Spec:** `docs/superpowers/specs/2026-12-10-action-groups-design.md`

## Global Constraints
- State key `pogg-v2-enabled` (per player, JSON array of action keys). The old `pogg-v4-classic` key and the Settings "Classic actions only" switch are retired; `POGG_CLASSIC` stays (the Classic master and migration).
- First run (no saved list): `pogg-v4-classic === '0'` → every free action; otherwise the Classic 44. Owned-bundle actions are always added on first run; buying a bundle enables its 3 actions; a locked bundle action can never be enabled.
- At least 6 actions must stay on (`PoggGroups.MIN`); below that the panel refuses with a message.
- Saved stickers, favourites and rank never drop because an action is switched off; buying a bundle never lowers a rank.
- V1-V3 ignore the enabled list (they show every free action plus owned bundle actions), as with Classic today.
- No external downloads. New text only through the language files (en/fr/pt); `tests/i18n.cjs` enforces parity.
- Script order: `actions.js` → `bundles.js` → **`groups.js`** → `animations.js` …; add the tag to the 4 pages and unify `?v=` (one value on every tag).

## Review Focus
1. Turning off the last actions: the 6th-to-last switch is refused everywhere (single, group, Classic, "Everything off" leaves 6, not 0).
2. A group or Classic switch that overlaps another (an action in both) shows a correct all/some/none and does not fight itself.
3. Reload keeps the choices; a second player starts from the first-run default, not from the first player's choices.
4. Buying a bundle with some actions off elsewhere enables only its 3; a bundle bought earlier but whose actions the player switched off stays off after reload.
5. Games, daily goals, sticker book, movie maker and RANDOM never offer a switched-off action; a game that no longer has enough actions hides itself instead of breaking.

## Interfaces
```js
// groups.js
window.POGG_GROUPS = [{id, icon, actions:[3-5 keys]}];          // 22 free groups covering the 90 free actions once
window.PoggGroups = {
  MIN: 6,
  all(): groups,                                                  // free groups + one group per bundle ({bundle:true})
  groupOf(key): group | null,
  state(set, keys): 'all'|'some'|'none',                          // set = Set of enabled keys
  toggle(set, keys, on, {locked}): {set, refused}                 // adds/removes (never a locked key); refuses if it would leave < MIN enabled
  initial({saved, legacyClassic, free, owned, classic}): Set      // saved array wins; else migration rule above
};
// v2.js (PoggV2): enabled (Set), isEnabled(k), setEnabled(keys, on) -> {refused}, enableOnly(keys), enabledSet(), refreshPlayable()
// v3.js buyBundle: after PB.add(id) calls V.setEnabled(b.actions, true)
```

## Group data (decision; the test enforces every free action appears exactly once)
food 🍽️ eat cook drink · routine 🌙 yawn sleep bath brush · home 🏠 stand sit light phone · hello 👋 wave shout laugh sneeze · music 🎵 piano sing guitar drums · party 🎉 dance party clap bell · moves 🏃 walk run jump climb · playground 🛝 slide swing hide grow · sports ⚽ ball cycle skate hoops bat · water 🌊 swim sail holiday fish · travel 🚀 drive fly rocket telescope moon · outdoors ⛺ camp kite treasure shiver · pets 🐶 dog cat bunny · farm 🐷 pig duck horse · wild 🦜 monkey parrot dino · makers 🎨 draw build game chess read · heroes 🦸 hero karate magic hat · happy 😊 happy excited proud love silly · tough 😢 sad cry angry scared frustrated · calm 😌 surprised shy worried calm breathe · babyplay 👶 baby rattle crawl babylaugh · babycare 🍼 stroller bottle babysleep babycry. Names in en/fr/pt as `group.<id>`.

---

### Task 1: Group data and pure logic
**Files:** Create `dist/groups.js`, `tests/groups.cjs`; Modify 4 HTML pages (script tag).
- [ ] **Step 1 (RED):** `tests/groups.cjs`: groups ids unique, each 3-5 keys, all keys exist in `POGG_ACTIONS` and are free, together they cover the 90 free actions exactly once; `all()` appends one group per bundle with `bundle:true`; `groupOf`; `state` returns all/some/none; `toggle` adds and removes, ignores locked keys, refuses (`refused:true`, set unchanged) when the result would be below `MIN`, and treats a turn-off that keeps ≥ MIN as fine; `initial` with a saved array returns exactly it (minus unknown keys), with `legacyClassic:'0'` returns all free + owned, with null returns Classic + owned, and always at least MIN keys.
- [ ] **Step 2:** `node tests/groups.cjs`; Expected: FAIL (no `groups.js`).
- [ ] **Step 3:** implement `groups.js` per Interfaces. **Step 4:** test passes; `node tests/verify.cjs` and `node tests/i18n.cjs` still pass.

### Task 2: Engine (replace the Classic switch)
**Files:** Modify `dist/v2.js`, `dist/v3.js`, `dist/v4.js` (remove the Classic row), `dist/i18n/*.js`, `tests/*.cjs` as needed.
- [ ] `v2.js`: load the enabled set (`pogg-v2-enabled`, `PoggGroups.initial`), `playable = allPlayable.filter(isEnabled)` on V4 (V1-V3: all of `allPlayable`), `setEnabled/enableOnly/enabledSet/isEnabled/refreshPlayable` per Interfaces (persist the list, fire `pogg:scope`), ranks scale by `max(enabledFreeCount, MIN)/freeKeys.length`; remove `classicOnly`/`setScope` and the `pogg-v4-classic` writes; typed switched-off word → toast with a hint to open the Actions panel (`bundle.locked` stays for locked ones).
- [ ] `v3.js` `buyBundle`: `V.setEnabled(b.actions, true)` after `PB.add`.
- [ ] `v4.js`: delete the Settings "Classic actions only" row and the `paintScope` code that used `V.classicOnly`.
- [ ] Headless checks (V4): first run → 44; with `pogg-v4-classic='0'` → 90; a saved list is honoured; `setEnabled` refuses below 6; after reload persists; second player gets the default; purchase enables 3.

### Task 3: The Actions panel
**Files:** Modify `dist/v4.js`, `dist/v4.css`, `dist/i18n/{en,fr,pt}.js`.
- [ ] Strings (3 languages): `group.<id>` ×22, `panel.title`, `panel.classic.title/desc`, `panel.quick.classic/all/none`, `panel.count` ("{a} of {b}"), `panel.min` ("Keep at least {n} actions on."), `panel.locked`, `panel.store`, `panel.bundles`, `rail.actions`.
- [ ] New rail drawer "Actions" (icon 🎛️, between Daily and the bottom group): Classic master card, quick buttons, group list with tri-state switch + count + chevron expanding to action chips, bundle groups last (locked ones greyed with a lock and an "Open the Store" button that calls `PoggV3`'s store opener). Chips and switches use `PoggGroups.toggle`; a refusal shows the `panel.min` toast.
- [ ] Style for bright and arcade looks; check 1400 px and 390 px in en/fr/pt (no overflow).
- [ ] Headless: toggling Classic, a group, an action updates `PoggV2.playable`, the picture cards, the counts in the panel; refusal at the minimum.

### Task 4: Every feature follows
**Files:** Modify `dist/games.js`, `dist/v3.js` as needed.
- [ ] Games hub: Guess the move needs ≥ 6 actions on, Copy ≥ 6, Memory ≥ 6 and a theme with enough actions (existing logic), My Day keeps hiding routines with switched-off actions, Spell It tops up (existing). A game below its minimum hides via `available()`.
- [ ] Daily challenge needs ≥ 3: ensured by the minimum of 6. Movie maker and sticker book read `playable` (verify only).
- [ ] Headless: with 6 actions on, the hub lists only games that can run, no script errors, every game starts.

### Task 5: Wrap-up
- [ ] Docs: `CLAUDE.md` (replace the Classic switch section with the Actions panel: state key, helpers, groups, minimum, V4-only), `START-HERE.txt`; unify `?v=` on every tag in the 4 pages and the START files.
- [ ] Update `tests/verify.cjs` only where it referenced the Settings switch (the Classic-44 check stays).
- [ ] Regression: all pages × en/fr/pt, none/all bundles owned, no script errors; Review Focus 1-5; final self-review of the diff (no subagent without the user asking).
