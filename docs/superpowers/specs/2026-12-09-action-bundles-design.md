# Action bundles in the Store: design

Status: awaiting approval (2026-12-09)

## Intent
Jordan earns coins (games, stickers, daily goals, movies) and can already buy wardrobe items. He should also be able to **buy bundles of brand-new actions** (about 3 each) in the Store, so the app keeps growing and coins feel meaningful. Developers can add a new bundle later with a small, well-defined amount of work.

## Decisions made with the user
- Nothing that exists today gets locked. All 90 current actions (Classic 44 + newer 46, feelings and babies included) stay free.
- Bundles contain **new** actions that we create. They are only playable once the bundle is bought.

## Goals / non-goals / anti-goals
- Goals: a Store tab for bundles, purchase with coins, newly unlocked actions appear everywhere (cards, RANDOM, daily goals, stickers, games, movie maker, typing), easy to add more bundles.
- Non-goals: real money, a different currency, selling single actions, selling feelings.
- Anti-goal: a purchase must never reduce progress or rank, and a locked action must never be reachable by accident (empty card, broken scene, silent failure).

## Approaches considered
1. **Gate the shared action list (chosen).** `PoggV2.playable` already feeds every screen. A locked bundle's actions are simply left out of it; buying a bundle adds them in place, like the Classic/All switch does. One mechanism, every feature follows.
2. A separate "Bonus actions" tab. Rejected: a second place to look, and games/daily/movies would not know about it.
3. Per-feature checks ("is this owned?") in each screen. Rejected: easy to miss one, which is the failure the anti-goal forbids.

## Design
- **Data.** `bundles.js` defines `window.POGG_BUNDLES = [{id, icon, price, actions: [k1, k2, k3]}]`; each action in `actions.js` carries `bundle: '<id>'`. Names and descriptions come from the language files (`bundle.<id>.name`, `.desc`). Ownership is stored in the existing `pogg-v2-owned` set as `bundle:<id>` (per player, same as wardrobe items).
- **Availability.** An action is available when it has no `bundle`, or its bundle is owned. V4's Classic switch still limits the free actions; owned bundle actions are available in Classic and All alike (he bought them).
- **Engine.** `v2.js` builds `playable` from availability; `PoggV2.buyBundle(id)` and a `refresh` update it in place and fire the existing `pogg:scope` event. Ranks scale from the *free* action count, so buying never lowers a rank; `tried` and favourites are never filtered by ownership.
- **Locked actions.** Never listed. Typing a locked word, or opening a shared movie link containing one, shows a friendly "Find it in the Store" toast (no sticker, no scene). V1 (no Store) simply does not list bundle actions.
- **Store UI.** A third tab, "Action bundles": one card per bundle (three emoji, name, short description, price button with the same "Need N more" logic). Tapping an action emoji plays a free preview of that action. Bought bundles show "Owned". After buying: confetti, chime, toast naming the new actions, and a NEW badge on their cards. The coins info and Store hint text mention bundles.
- **A bundle's content (per action).** actions.js entry; choreography and stage art in `bundle-adventures.js` (same `add(...)` contract as the other adventures); a `backgrounds/<key>.svg`; sound cues and a music theme; `durations`; entries in `levels`; `word`, `alias`, `label`, `msg` in en/fr/pt; a category in V2's `groups`.
- **Pricing.** 45 coins per bundle (a few games plus a sticker or two). Easy to change per bundle.
- **Tests.** The "exactly 91 actions" invariants become "91 free + the actions of every bundle", bundles have exactly 3 actions, every bundle action has all assets, locked actions are absent from `playable` until bought, and buying twice or without enough coins is refused.

## First content (to confirm)
Two bundles (6 new actions) to prove the system; more can follow, each costs real design work per action.

## Left to the builder
File layout inside `dist/`, exact card layout in the Store, animation details of each new action.
