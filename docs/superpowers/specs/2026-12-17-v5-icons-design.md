# Pogg V5: new action icons

**Why:** the action emoji look cheap next to the drawn characters and change from device to device.

**What:** `dist/v5.html` = V4 plus new card art. V1 to V4 stay as they are.
- Picture cards show the action's own background (`backgrounds/<key>.svg`) as a small scene, with the icon on top.
- Every action emoji (119, all in the set) is drawn as a Microsoft Fluent 3D emoji (MIT licence), saved locally as `dist/icons/<codepoints>.png` (128 px), so it works from `file://` and looks the same everywhere.
- The swap covers every place action icons appear (cards, sticker book, daily tasks, movie maker, Actions panel, games), but not the scene itself (props keep their emoji sizing).

**Approaches considered:**
1. Fluent PNGs swapped in by a text-node observer in `v5.js` (chosen): no edits to the ~15 call sites, V1-V4 untouched. Same technique as Twemoji's `parse()`.
2. Change `icon` in `actions.js` to an image: breaks places that use it as plain text (`textContent`, titles) and changes V1-V4.
3. Hand-drawn SVG icon for each action: best style match, far more work.

**Wiring:** `v5.js`, `v5.css`, `START-V5.html`, V5 in `nav.js` and the V4/V5 Versions drawer (`ver.*` keys in en/fr/pt), Fluent `LICENSE` in `dist/icons/`.

**Left to the builder:** card layout details (icon size, label over the scene), arcade and bright looks both readable.

**Revised after review with the user:** cards no longer show the scene (it read as muddy and busy). They are candy buttons: one bright colour per category, big icon, chunky edge (option A of three mockups).
