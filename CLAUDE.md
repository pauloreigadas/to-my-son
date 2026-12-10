# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Pogg is a children's word-action game: pick/spell one of 90 action words and a selectable character (Pogg, Milo, Luna, Pip, Ziggy) performs it with an animated SVG rig, an illustrated background, synchronized sound effects and ambient music. It is a **static, dependency-free site** — no package.json, no bundler, no build step. `dist/` is both the source and the deployed directory (`.openai/hosting.json` serves `dist` as static hosting).

## Running and testing

- Play: open `START.html` (redirects to `dist/index.html`) by double-click; no server needed. Keep `START.html` and `dist/` together.
- Test: `node tests/verify.cjs` — plain Node + `assert`, no test runner. It loads the browser scripts into a `vm` context with stubbed `AudioContext`/`document`, so it only works while those scripts stay free of top-level DOM requirements. There is no way to run a single test; the file is one sequential script that prints `PASS:` lines.
- No linter or formatter is configured. Files are hand-written, dense, often minified-style JS.

## Architecture

All JS is classic scripts (no modules) that communicate through `window.*` globals, so **load order in `dist/index.html` is the dependency graph**:

`i18n/core.js` → `i18n/en.js` → `fr.js` → `pt.js` → (inline `PoggI18n.applyStatic()`) → `actions.js` → `bundles.js` → `groups.js` → `animations.js` → `sounds.js` → `adventures.js` → `more-adventures.js` → `natural-motion.js` → `premium.js` → `backgrounds.js` → `characters.js` → `app.js`

- `actions.js` — `POGG_ACTIONS`: frozen table of the 90 playable actions plus the hidden `think` entry (`hidden: true`, filtered out of cards, RANDOM and the word list). Fields: icon, `isNew` (shows the shiny NEW badge on its picture card; clear it when an action is no longer new), message, motion, prop, placement, effect, scene.
- `animations.js` — `POGG_MOTIONS` used by `app.js` for the simple Web Animations on the actor/prop/effect.
- `sounds.js` — `PoggAudio`: WebAudio synthesis of effects (cue types are `case '...'` branches), per-action soundtrack (`musicFor`), mute state.
- `adventures.js` — `PoggAdventures`: choreography for 34 of the original actions, each with a `label` (background title) and a `pose({a,q,p,s})` function returning joint coordinates.
- `more-adventures.js` — extends `PoggAdventures` with 17 newer actions (skate, hoops, game, build, dino, hero, karate, fish, rocket, magic, treasure, guitar, drums, kite, bat, chess, telescope) and `think`. Uses the same `add(key,label,ambience,cues,pose,stage,prop,front,duration,opts)` contract; `opts.fixed` puts the stage in the non-moving world layer, `opts.both` makes the left hand grip too. Pose `fx` keys are transforms applied to `#id` elements in `stage` (the test checks every key exists). Prop/stage art is hand-written SVG in 240x350 character space.
- `animals.js` — six more pets (bunny, pig, monkey, duck, horse, parrot) in the same `PoggAdventures` contract as the dog/cat (`fixed` stage, animal art in a scaled `#pet` group). V2's 🐾 Animals chip lists `dog cat bunny pig monkey duck horse parrot` (`groups.animals` in `v2.js`).
- `natural-motion.js` — `PoggMotion`: easing/keyframe `track`, IK `joint`, `stride` helpers shared by all rigs.
- `premium.js` — `PoggScenes`: the SVG rig renderer and scene player. Owns the first ten hand-built actions (wave, hat, eat, draw, bell, stand, cook, drive, clap, swim) plus `durations` and `cues` (sound cue timings as normalized 0–1 pairs `[at, type]`) for **all 91** scenes (90 playable + `think`).
- `backgrounds.js` + `backgrounds/<action>.svg` — `PoggBackgrounds`: one SVG per action key, labels taken from `PoggAdventures`.
- `characters.js` — `PoggCharacters`: switches the five characters' appearance on the shared rig.
- `app.js` — UI wiring (spelling/picture modes, aliases like `hopping`→`jump`/`soccer`→`ball`, reduced-motion handling, `play`/`reset`). A word that is not an action or alias plays the `think` scene with a custom bubble instead of an error. Calls into the globals above with optional chaining.

### Invariants to keep when adding or changing an action

The test enforces that the same 91 keys exist in `POGG_ACTIONS`, `PoggScenes.durations`/`cues`, and `PoggAdventures` (plus the original 10); that every key has `dist/backgrounds/<key>.svg` and a `musicFor` soundtrack; that every cue `type` has a matching `case` in `sounds.js`; that cue times are strictly between 0 and 1; and that `pose()` output is finite across sampled times and continuous at known transition points (`jump`, `hide`, `slide`, `cycle`, `walk`, `run`). Audio `stop()` must fade out in 65 ms.

### Cache busting

Every script/stylesheet reference in `dist/index.html` carries the same `?v=` tag (currently `i18n-5`; all four pages and the `START*.html` files), and the START files link the same value. Bump these when shipping changes so cached assets don't go stale.

### Checking animations visually

Headless Chrome can screenshot a scene, but `requestAnimationFrame`/`performance.now` must be replaced with a manual clock (stub both, call `play(key)`, then step the queued callbacks by a fraction of `PoggScenes.durations[key]`); virtual-time budgets alone do not advance the scene.

### Pogg V2

`dist/v2.html` is a second front-end over the same engine (same element ids, same scripts), plus `v2.css` (skin, particles, dialogs) and `v2.js` (features). `index.html` stays the classic V1; `START-V2.html` redirects to V2. `v2.js` wraps the V1 `play()` global (`window.play = ...`) instead of editing `app.js`, and uses `aliases`/`POGG_ACTIONS` from it. It adds: category/favourite chips, daily challenge + streak, sticker book, story mode (several words typed in a row play in sequence), per-ambience particles over the scene, confetti/hop rewards, volume + music toggle (`PoggAudio.setVolume/setMusic/ui` in `sounds.js`). Persistence is `localStorage` keys `pogg-v2-tried`, `-fav`, `-daily`, `-streak`, `-sound`. `v2.html` is a static copy of `index.html` with four edits (title, `v2.css` link, V2 badge, `v2.js` script); patch it when `index.html` markup changes. New actions need a category in the `groups` map in `v2.js` (unlisted ones only show under All).

V2 defaults to a dark "arcade" theme (`body.arcade`, section V2.2 at the end of `v2.css`; toggle stored in `pogg-v2-theme`) aimed at older kids: bold headline, rank/XP bar (`ranks` in `v2.js`, level-up banner), neon cards. Remember to restyle any new V2 UI for both `.arcade` and the bright default.

Sound levels: `levels` in `sounds.js` is a per-action loudness trim measured by rendering every scene through an `OfflineAudioContext` in headless Chrome (target about -43 dB RMS before the master gain; spread was 19 dB, now about 3 dB). After adding or changing an action's cues or music, re-measure and update its entry. Menus in V2 must override the global `input{...}` text-field styles (see the settings popover rules in `v2.css`).

Sound design notes: avoid square/sawtooth waves and unfiltered harmonics (they read as metallic). `tone()` low-passes every non-sine voice, the master chain has a soft room reverb and a 3.6 kHz low-pass, and the cat purr is amplitude-modulated low-passed noise (`purr()`). Re-run the offline loudness measurement after sound changes.

Voices: Pogg's own sounds (hello, hey, giggle, cheer, ahh, yawn, hmm, whee, sneeze, brr, hiyah and his default `signature()`) use `coo()` in `sounds.js`: a soft round voice made of a few sine harmonics with a pitch scoop, slow vibrato, random drift and a breath of air; it follows the character's pitch unless `{fixed:true}`. `vowel()` below is still used for singing and the animals. `vowel()` in `sounds.js` is a formant synth (vibrato sawtooth through two moving band-pass filters) used for Pogg's speech, singing, and the cat/dog/seagull sounds; `signature()` gives each character its own sound (Pogg pop, Milo yip, Luna squeak, Pip oink, Ziggy chatter) and `PoggCharacters.apply` calls `PoggAudio.setCharacter`, which also shifts speech pitch. Use `{fixed:true}` for sounds that must not follow the character's pitch (animals, singing in key).

Singing: `sing()` in `sounds.js` takes [[Hz,beats]] phrases and renders each note as a scooped, delayed-vibrato 'la' with a detuned chorus double, a third above on held notes, and a soft chord pad; the sing scene's four cues (vocal1-4) form a short tune that resolves on C.

### Pogg V3

`dist/v3.html` = the V2 page plus `profiles.js`, `v3.js`, `v3.css`. All three views show a V1/V2/V3 switcher injected by `nav.js` (+`nav.css`) into `.header-actions`; add the two tags to any new page. `START-V3.html` redirects to V3.
- **Profiles** (`profiles.js`, must load before `v2.js`): patches `Storage.prototype` so every `pogg-v2-*` key is stored as `@<playerId>:pogg-v2-*` for non-default players; Player 1 keeps the plain keys (existing progress survives). Profile list/active player live in `pogg-v3-profiles` / `pogg-v3-active`; switching reloads the page.
- **`v3.js`** reads `window.PoggV2` (exported at the end of `v2.js`) and listens for `pogg:sticker` / `pogg:daily` events. Features: coins (`pogg-v2-coins`), Guess the Move (3 levels, uses the original `play` so no sticker/toast spoilers; `body.guessing` hides every label), Wardrobe (outfit SVG in `art`, head items go inside `#headRig`, neck items at the end of `#pogg`; re-applied by a MutationObserver on `#pogg`, because `characters.js` swaps that svg's contents), Movie maker (`#movie=a,b,c` share links), player dialog.
- New tabs live in `.modes`; `showPanel()` in `v3.js` is the only place that toggles `#spelling`, `#pictures`, `#guess`, `#movie`.

### Movement polish

`premium.js` render loop has a "life layer" (after `settle`) applied to every action: crouch anticipation, velocity-based squash/stretch with a landing squash, hand follow-through (`lS`/`rS` spring followers; skipped for `clap`), head counter-rotation, and springy ears/tails (`#earsRig`, `#tailRig` groups added in `characters.js`; Pogg has none). Walk, run, jump, cycle, ball etc. are re-posed in `natural-motion.js` (it wraps the poses from `adventures.js`, so edit gaits there, not in `adventures.js`). Keep wrists at least ~50 units from the shoulder, or the elbow curve folds across the torso.

### Pogg V4

`dist/v4.html` = the V3 page plus `v4.css` and `v4.js` (loaded after `nav.js`). `v4.js` does not rebuild features: it re-homes existing V2/V3 elements and removes the old `<header>`.
- **Play modes** (`.modes`: Spelling / Picture / Guess / Movie) become a tab bar at the top of `.controls`, where their content appears (`.v4-tabs`).
- **Icon rail** (`nav.v4-rail`): top group Me, Stickers, Wardrobe, Daily; bottom group Settings, Versions. Me/Daily/Settings/Versions open a slide-out drawer (`aside.v4-fly`, one `.v4-panel` each, created by `panel(id,icon,label,title,place,...nodes)`); Stickers and Wardrobe are `quick()` buttons that click the original (stashed, hidden) buttons so they open their dialogs. Me holds the greeting, player button, coins, rank bar and friend switch.
- Drawers close on Esc, outside click, or using a moved control that opens a dialog. Badges: coins on Me, daily progress on Daily (MutationObservers). The settings popover is replaced by the Settings drawer (volume, music, arcade look, menu side), writing the same `pogg-v2-sound` / `pogg-v2-theme` keys; the side is `pogg-v4-side` (`body.v4-right`). Below 900px the rail becomes a bottom tab bar and drawers become bottom sheets.
- Versions are listed (with descriptions) in the Versions drawer; keep that list in sync with `nav.js`. Do not use a bare `<header>` element inside the app: `style.css` styles `header` globally. Rail buttons use the form `ICON <span>Label</span>`.

V4 stage: the old "Ready to play" bar is restyled as two chips over the scene (action name + music mood). On wide screens the scene fills the window height and `v4.js` sets `--k` on `.scene` (scene height / 370, max 1.9); `v4.css` scales #actor, #worldStage, #propAnchor and .shadow by `--k`, and `premium.js` multiplies actor translation by it. New absolutely-positioned scene layers should use `calc(Npx*var(--k,1))` sizes in V4.

### Feelings

`emotions.js` adds 15 feeling actions (happy, sad, cry, angry, scared, surprised, excited, proud, shy, worried, calm, frustrated, love, silly, breathe) and `window.PoggFace`, which draws an expression layer (`#pfFace`: brows, eyelids, mouth, tears, blush, sweat, hearts) over the face of any character; `premium.js` calls `PoggFace.set(def.face)` on play and `clear()` on stop. Face geometry has two variants (Pogg's original art vs the generic friends); baseline mouth/brow paths are found by their `d` prefixes and hidden via `.pf-hide` while an expression shows (`emotions.css`). Add a new expression as an entry in `X` plus an action with `face:'name'`. **`cry` is silent on purpose**: `sounds.js` has a `quiet` set that skips all effects, music and ambience, and the test asserts it. V3/V4 show a feeling card (`FEEL` table + `feelRender()` in `v3.js`: body cues, coping tips, a daily check-in log in `pogg-v2-feelings`, a copy-for-a-grown-up summary) at the top of the controls whenever a feeling action is played, from Picture mode (use the 💛 Feelings chip), Spelling mode (typing, with aliases such as `crying`, `mad`), or anywhere else; it hides for other actions and during Guess the move or movies. There is no separate Feelings tab. Calm mode (`pogg-v2-calm`, `body.calm`, `PoggV2.setCalm`) removes particles, confetti, hops and drifting backdrops.

V4 split layout (desktop): `.game` is a two-column grid: Pogg's panel (`.scene`, fixed share of the window, full height) and the controls panel (`.controls`: tab bar + the active mode, scrolling inside). Pogg's size comes only from his own panel (`fit()` in `v4.js` sets `--k` from the scene's height and width), so it never changes with the action or the tab. The action name / music chips are moved inside the scene. Picture mode is a wrapping, vertically scrolling grid (arrows hidden). Below 900px everything stacks as before. Keep new tab panels `.v3-panel`-style (scrollable) so they fit the controls column.

The feeling card can collapse to a compact row (▴/▾ button, remembered in `pogg-v2-feelsmall`; styles under `.v3-feelcard.small` in `v3.css`).

### Babies

`baby.js` adds eight baby actions (baby, stroller, babycry, babysleep, bottle, rattle, crawl, babylaugh) using a reusable `baby(face)` sprite (faces: happy, laugh, cry, sleep; tears use the `.baby-tear` class in `emotions.css`). They are silent on purpose: their keys are in the `quiet` set in `sounds.js` (exposed as `PoggAudio.isQuiet`), and the test asserts it. V2+ has a 👶 Babies filter chip (`groups.babies` in `v2.js`). To make another scene silent, add its key to `quiet`.

Silent scenes are marked three ways (`app.js` + `emotions.css`): a dashed outline and a 🔇 after the name on the picture card, a "No sound" pill (`#quietMark`) inside the scene, and a "No sound for this one" music chip. Sticker rewards also skip their chime for silent scenes (`v2.js`).

V4 split is now 50/50 (`.v4 .game{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}` at the end of `v4.css`); change those two tracks to rebalance.

Picture card badges: top-left ♡ favourite, top-right NEW, bottom-left 🔇 (no sound, `.quiet-badge`), bottom-right green ✓ (discovered, `.card.tried::before` in `v2.css`). The name label stays clean; the card `title` says "Discovered · No sound".

A one-line key for the card badges (`.v2-legend`, built in `v2.js`) sits under the category chips.

Arm elbows: `setArm()` in `premium.js` now evaluates both elbow solutions and picks the lower, more outward one (with hysteresis), instead of using a fixed side, so arms no longer fold across the body. Avoid targets that cross the midline (x near 118) for a hand unless the pose truly needs it (use one-handed holds, as in the stroller).

Expression eyelids (`lids()` in `emotions.js`) are clipped to the eye shape (per-eye `clipPath`, rotation in the geometry), not free polygons. Scenes with a second figure (baby crib) move Pogg aside via pose `x` so nothing hides the other figure.

Store / wardrobe (`v3.js`): one dialog with two tabs. **Store** lists every item in `art` with a coin price; tapping the picture previews it on the character without buying (`preview`), the price button buys once (stored in `pogg-v2-owned` as `slot:id`) and wears it; bought items show "Purchased". **My wardrobe** lists only owned items with Wear / Take off (`pogg-v2-outfit`). V3 header and the V4 rail have separate Store and Wardrobe buttons (`.v3-storebtn`, `.v3-wardbtn`). To add an item, add `[name, emoji, price, svg]` under a slot in `art`.

### Games hub

The old "Guess the move" tab is now **Games** (V3/V4): `gamesHub()` in `v3.js` lists the built-in Guess the move plus every game registered in `window.PoggGames.list` by `games.js` (loaded after `v3.js` in `v3.html`/`v4.html`). `v3.js` exposes `window.PoggV3` (`panel`, `hub`, `addCoins`, `shuffle`, `FEEL`, `art`, `setTemp` for a temporary outfit, `record` for best scores in `pogg-v2-games`). Games: Feelings Detective, Copy Pogg (Simon-style order memory; uses `window.reset()` to cut actions short), Memory Match (themes from `PoggV2.groups`), Dress Pogg like… (temporary outfits, looks table `looks`), My Day (routines in `days`, no timer), Spell It (letter tiles + keyboard). A game is `{id, icon, title, desc, start}`; it should call `stop()` cleanup (timers, key handlers, `body.guessing`, temp outfit) and render into `PoggV3.panel`. `PoggGames.stop` runs automatically when leaving the Games tab. Games that hide labels use `body.guessing`.

**Element ids**: the page already has ids like `next`, `prev`, `word`, `form`, `random`, `cards`. Controls built by games must use unique ids (games use a `gm` prefix); `getElementById` returns the first match, which silently wired a game's Next button to the hidden picture-mode arrow. Test Next flows by clicking the real visible buttons.

Coins UI (`v3.js`): a drawn gold `COIN` svg (the 🪙 emoji renders grey on some systems) is used everywhere; `.v3-coins` is a button that opens `coinsInfo()` (balance, how to earn, link to the Store). V4 shows the same wallet chip at the end of the tab bar (`.v4-wallet`) and the balance as the Me badge. Store buttons show `Need N more` when too expensive. Keep earn amounts in the info list in sync with the code.

### Languages (English, French, Brazilian Portuguese)

All visible text lives in `dist/i18n/en.js`, `fr.js`, `pt.js` (flat dotted keys: `word.<action>`, `alias.<action>`, `label.<action>`, `msg.<action>`, `ui.*`, `feel.<k>.*`, `item.<slot>.<id>`, `g.*`, ...). Code never contains display text: it calls `PoggI18n.t(key, {vars})` (`{name}` placeholders), `PoggI18n.word(actionKey)` for an action's name, and `PoggI18n.resolveWord(typed)` to turn what a child types (any language, accents and capitals optional, English always accepted) into an action key. Static HTML uses `data-i18n="key"` (text), `data-i18n-html="key"` (trusted markup, e.g. the hint buttons) and `data-i18n-attr="attr:key,..."`; for text next to other elements use `<i18n-t data-i18n=...>` (no CSS targets it). The language is stored in `pogg-lang`; `i18n/picker.js` adds the language switch, a segmented EN | FR | PT radio group `#langPick` (V1 header compact, V2/V3 popover and V4 Settings drawer full width) and switching reloads the page. Progress keys are not per language.

Rules: add a key to all three files (`tests/i18n.cjs` checks key parity, `{placeholders}`, that typed words never collide across languages, that every action has msg/label, that Spell It has at least 10 words per level in each language, that every `data-i18n` key exists, and that no English phrase is left in `dist/*.js`; a lone word only counts when it stands alone in quotes). Scene labels keep the token `POGG` (replaced by the character's name). Keep rail/tab labels short (French and Portuguese run longer). Default player name is stored empty and shown as `Player N` translated. To add a language: new `i18n/xx.js`, register it in `core.js` `LANGS`, add the script tag to the four pages, run the tests.

### V4 Actions panel (Classic > groups > single actions)

A rail icon (🎛️ "Actions") opens a drawer in V4 to switch actions on and off: quick buttons on top ("Classic only" = the original 44, `POGG_CLASSIC`, and the others below), then the themed **groups** of 3-5 actions (`POGG_GROUPS` in `groups.js`: 22 free groups covering the 90 free actions exactly once, plus one group per Store bundle), and each group opens like a drawer into one row per action, each with its own switch. All three edit one per-player Set of enabled keys (`pogg-v2-enabled`, a JSON array). Quick buttons: Classic only, Everything on, Everything off (keeps the first 6), No sound only (the actions `PoggAudio.isQuiet` marks silent) and With sound only. A group switch is simply on when at least one of its actions is on (no half state, shown as "3 of 4 on"); tapping it turns all its actions off when it is on, and all on when it is off.
- **Logic** is pure and tested (`tests/groups.cjs`): `PoggGroups.{MIN, all, groupOf, state, toggle, onlyMin, initial}`. `MIN = 6`: a switch-off that would leave fewer than 6 actions on is refused with a toast (the Guess/Memory games and daily goals need that many). Locked bundle actions can never be enabled. `initial()` builds the first list: a saved list wins; otherwise the retired `pogg-v4-classic` key decides (`'0'` = all free actions, else Classic), plus owned bundle actions; a saved list under 6 falls back to that default.
- **Engine** (`v2.js`): on V4 `PoggV2.playable` = free actions + owned bundle actions filtered by the enabled set (V1-V3 ignore the list and show everything available). `setEnabled(keys,on)`, `replaceEnabled(keys)`, `enabledSet()`, `isEnabled(k)`, `refreshPlayable()` edit `playable` in place and fire `pogg:scope`, so cards, RANDOM, daily goals, stickers, games, movie maker, counts and the word list follow without reloading. Buying a bundle enables its 3 actions (`buyBundle`). Ranks scale by `max(enabled free actions, MIN) / free actions`, so switching things off or buying never lowers a rank; stickers and favourites are never dropped. A typed or linked word for a switched-off action does not play and shows the `panel.off` toast; a locked one shows `bundle.locked`.
- **Panel** (`v4.js` "Actions panel" block, styles `.v4-act*` in `v4.css`): one `click` listener on the box calls `e.stopPropagation()` because the list re-renders (the document's click-outside rule would otherwise close the drawer on a detached target). Locked bundle groups are greyed with a lock and an "Open the Store" button (`PoggV3.openStore('bundles')`).
- **Games** follow `playable` at call time; `available()` hides a game that cannot run: Feelings Detective needs its 14 feelings on, Copy Pogg 8 actions, My Day at least one routine whose actions are all on; Guess the move plays fewer than 10 rounds and Memory fewer pairs when few actions are on.
- To add an action: put it in exactly one group in `groups.js` (the test enforces it) and add `group.<id>` names in the three language files for new groups.

### V4 tab gags

When you switch tab in V4 (`#spellingTab`, `#pictureTab`, `#guessTab`, `#movieTab`), `v4.js` ("a little show for each tab") plays a short gag over Pogg's panel: spelling = letters of a random word pop up while he wobbles, pictures = camera 📸 + white flash, games = 🎮 spins and stars burst while he hops, movies = 🎬 clapperboard drops, spotlight and a bow. Each also sets a localized bubble line (`gag.*` keys, restored after 2.6 s) and a small sound (`PoggAudio.ui('spell' | 'shutter' | 'gameon' | 'clapper')` in `sounds.js`). The gag uses WAAPI on `#actor` plus a `.v4-gag` overlay (`.v4 .scene` is a size container so emoji can move in `cqw/cqh`); it is skipped while an action, game round (`body.guessing`) or movie is playing, only the bubble shows with reduced motion, and only a click sound with Calm mode. Add a new tab by adding an entry to `gags`, `tabs` and `tabLine`.

### Scenes that sit inside their scenery

`premium.js` has a `#sceneBack` group (`back`) drawn behind the whole body, so a prop can be something Pogg is *in* or *on*. Drive builds its car there (back layer = seat and doors, front layer = hood and dashboard via `prop`, steering wheel in `scenery` so hands stay on top). For a normal `add(...)` scene pass `{back:true}` as the last argument (`add(key,label,ambience,cues,pose,stage,prop,front,duration,{back:true})`) and its `stage` art goes behind him; `sit` uses it for a chair at Pogg's scale (seat top y 288, floor 338). A pose can set absolute `feet:[[x,y,angle],[x,y,angle]]` in actor coordinates (the actor's `y` shift is applied on top), so plant feet at `317 - y`.

### Recorded sound effects (CC0)

Some cues now play real recordings instead of synthesis: footsteps (`step`), soft thuds (`land`, `seat`), the bell, swing creaks, book pages, cloth rustle and `click`, plus the UI sounds `tap`, `chip`, `fav` and `chime` (Kenney's CC0 packs Impact Sounds, RPG Audio and Interface Sounds; credits in `dist/sfx/LICENSE.txt`). The clips are mono 24 kHz WAV, bundled as base64 in `dist/sfx.js` (`window.POGG_SFX`) so they load even from `file://`, where `fetch` is blocked. `sounds.js` decodes them in the background (`loadSfx`), and `sample(kind, t, gain, rate, jitter)` plays a random variant with a little pitch/gain variation; a cue is written `case 'x':if(sample('x',t,gain))break;` followed by its synthesized version, which is the fallback until the clips are decoded or if decoding fails. To add or swap a clip: convert it to a WAV, add its name to the `SFX` map in `sounds.js` and to `sfx.js`, keep the CC0 credit, then re-measure loudness (the offline harness must call `PoggAudio.setSfx(name, buffer)` for each clip) and update `levels`. `tests/verify.cjs` checks every named clip exists in `sfx.js`. Pogg's own voice (`coo()`) and animals are still synthesized: no CC0 recording of a cute voice was found.

### Store action bundles (30 purchasable actions)

The Store's third tab sells 10 bundles of 3 brand-new, animated actions (space, circus, pirates, heroes, jungle, winter, wizard, dancefloor, chef, silly), 45 coins each. Nothing that existed before is locked.
- **Data:** `bundles.js` holds `POGG_BUNDLES = [{id, icon, price, actions:[k1,k2,k3]}]` and `PoggBundles` (`ownedIds/has/ofAction/unlocked/add`). Ownership is the per-player JSON array in `pogg-v2-bundles` (not `pogg-v2-owned`: the wardrobe keeps a stale in-memory copy of that one). Each bundle action in `actions.js` has `bundle:'<id>'` and `isNew:true`.
- **Availability:** `v2.js` builds `PoggV2.playable` from the free actions plus the owned bundle actions (`inSet`: on V4 the enabled set from the Actions panel decides; buying a bundle enables its 3 actions). `PoggV2.refreshPlayable()` recomputes in place after a purchase or an Actions panel change. Ranks scale by the *free* action count so buying never lowers a rank. `resolve()` ignores locked actions; typing one shows the `bundle.locked` toast. `app.js` builds a card for every action and hides locked ones with `.scope-off` (V1, which has no Store, therefore shows only owned ones).
- **Store UI:** `shop('bundles')` in `v3.js` (`bundleCards()`, `buyBundle(id)` → `'ok' | 'owned' | 'poor'`, exposed as `PoggV3.buyBundle`). Tapping an action emoji plays a free preview through `basePlay`.
- **Scenes:** `bundle-adventures.js` (loaded after `baby.js`), same `add(...)` contract as `more-adventures.js`. Use `{back:true}` for stage art that must sit behind Pogg (fx ids are looked up in both layers), `{fixed:true}` when the scenery must not move with him (UFO beam, vine). Keep an action's key equal to its English word: card clicks call `play(key)`, which resolves it as a typed word, so a key that is another action's alias plays the wrong scene (that is why `robodance` is not `robot`).
- **Adding a bundle:** write its 3 scenes, then call `register({...})` from `tools/bundle_add.py` (bundles.js entry, actions.js lines, en/fr/pt words/aliases/labels/messages and bundle name/description, music theme, V2 `groups.bundles`, backgrounds from `tools/make_backgrounds.py` themes). Then `node tools/collisions.cjs` (typed-word clashes), `node tests/bundles.cjs`, `node tests/verify.cjs`, `node tests/i18n.cjs`, look at the scenes with `python3 tools/contact_sheet.py out.png key1,key2,key3 .25,.5,.75`, and rebalance loudness with `python3 tools/measure-loudness.py --apply`. Update the bundle count pinned in `tests/bundles.cjs`.
- **Dev tools** (`tools/`, macOS + Chrome): `cdp.cjs` (run a page), `pagecheck.py` / `screenshot.py` (run JS in a page, print or screenshot), `contact_sheet.py`, `measure-loudness.py`, `i18n_add.py`, `make_backgrounds.py`, `bundle_add.py`, `collisions.cjs`.
