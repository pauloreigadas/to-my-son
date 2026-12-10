# Action groups and the Actions panel: design

Status: awaiting approval (2026-12-10)

## Intent
Let a parent (or Jordan) choose which actions are in play, at three levels of control: one big **Classic** switch (the original 44), themed **groups** of 3-5 actions (Food, Music, Playground...), and each **action** on its own. Games and every other feature use only the actions that are switched on. Actions not bought yet stay switched off.

## Decisions made with the user
- Hierarchy: Classic (big control) > groups > single actions.
- It lives in the V4 side bar. Unbought bundle actions are disabled.
- Games and the other features follow the control.

## Goals / non-goals / anti-goals
- Goals: one panel to understand and change what is available; bulk switches (Classic, group, everything on/off); state shown clearly (all / some / none); choices remembered per player.
- Non-goals: V1-V3 getting the panel (they keep showing every free action); sharing settings between players; scheduling.
- Anti-goals: turning off so much that a game or the daily goal breaks (not enough actions), a switch that silently does nothing, losing stickers or progress by switching things off.

## Approaches considered
1. **One set of enabled actions; Classic, groups and single actions are three ways to edit it (chosen).** State = the list of enabled action keys. A group or Classic switch just adds or removes its members; a switch shows all/some/none from the list. Simple to reason about, nothing to reconcile when groups overlap.
2. Independent flags for Classic, each group and each action, combined at read time. Rejected: overlaps (an action in Classic and in Food) make the result ambiguous.
3. Keep the Classic / All switch and add the panel on top. Rejected: two controls for one job.

## Design
- **State.** `pogg-v2-enabled` (per player, JSON array of action keys). Locked bundle actions are never enabled; buying a bundle enables its 3 actions. First run: if `pogg-v4-classic` was `'0'` (All) enable every free action, otherwise enable the Classic 44; plus owned bundle actions. The old `pogg-v4-classic` key and the Settings "Classic actions only" switch are retired (the panel replaces them).
- **Availability.** `PoggV2.playable` = free actions + owned bundle actions, filtered by the enabled list. `PoggV2.setEnabled(keys)` recomputes in place and fires `pogg:scope` (as the Classic switch and purchases do today), so cards, RANDOM, daily goals, stickers, games, movie maker, counts and the word list follow. Ranks scale by the number of enabled free actions over all free actions, never below a floor, so a purchase never lowers a rank. Saved stickers/favourites are never dropped.
- **Minimum.** At least 6 actions must stay on (the Guess, Copy and Memory games and the daily goals need that many); the panel refuses to go below it with a friendly message. Games that still lack enough actions for a given mode hide themselves from the hub (`available()` already exists).
- **Groups.** `groups.js` defines `POGG_GROUPS = [{id, icon, actions:[3-5 keys]}]` for the 90 free actions (about 20 groups) and each of the 10 bundles is also a group (3 actions). Every free action is in exactly one group (tested). Names come from the language files. Classic is a separate master defined by `POGG_CLASSIC` (the 44).
- **Panel.** A new "Actions" icon in the V4 left rail opens a drawer:
  1. a big **Classic** card (icon, "44 original actions", switch showing all/some/none, "x of 44 on");
  2. quick buttons: Classic only, Everything on, Everything off;
  3. the group list: icon, name, "2 of 3", a switch, a chevron that expands to the action chips (emoji + word), each tappable to switch it;
  4. bundle groups come last; an unbought one shows a lock, its actions are greyed out and un-switchable, and a button jumps to the Store's bundles tab.
  Tapping an action chip while it is on and the minimum would be broken shows the message instead. Shown in en/fr/pt and in the bright and arcade looks, at desktop and phone widths.
- **Other features.** Games hub, movie maker picker, sticker book, daily challenge, Spell It and Memory already read `playable`; the Feelings card is unaffected (typing a switched-off word still gives the usual "not available" message, with a hint to open the Actions panel).
- **Tests.** Groups cover the 90 free actions exactly once, each group has 3-5 actions, ids unique, no bundle action in a free group; enabling/disabling logic (group, Classic, minimum, migration from `pogg-v4-classic`, purchase auto-enables, locked can never be enabled) as a pure helper tested in Node; headless checks for the panel and for games/daily/movies following it.

## Left to the builder
Exact group names and which actions go in which group (themes proposed in the plan), panel layout details, the copy for messages.
