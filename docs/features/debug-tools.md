# Debug tools

These tools inspect the map and the card art. They are not part of a turn.

`DebugMode` is on in `npm run dev`, and on the live site when the address has `?debug`. `main.ts` reads `import.meta.env.DEV` once and passes that `isDev` flag in. `isOn()` is true when either one is set. `?debug&debugOptions=links,steps` starts the link overlay, the step numbers, or both already visible. Those starting options come from the address.

While debug mode is on, every secret door is treated as already found, so the Hero can walk the whole map. `DungeonSession` only stores that list. It does not know about debug mode.

`DebugTools` listens to the board events. On `BoardDrawing` it attaches `DebugOverlayListener` and `MonsterCardPreviewListener`, once. On `BoardDrawn` it places the **Load reference image** button, once. `PlayOverlay` redraws when the hero moves, a turn begins or ends, or a secret door search finishes. It reads `heroTurnState()`, draws the glow, and then publishes `OverlayDrawn`. The listeners hear that and do their own work.

- **B** shows a fan line drawing of the board, 2200 by 1702, over the spaces. The picture is not in the repo. Locally it can come from `local-reference/reference-board-map.png`. The button loads a file from the player's computer and publishes `ReferenceImageLoaded`. Nothing is uploaded.
- **L** draws each stored link once: open halls in green, ordinary doors in yellow, secret doors in purple dashes.
- **D** prints the step count on each glowing space. The listener calls `SpacesAHeroCanMoveToQuery` from the drawn board, the hero's space, the found secret doors, and the cleared rooms the session already exposes. When the overlay is drawn it reads `heroTurnState().turnHasEnded`, and it prints nothing after the turn ends. The turn state does not keep the numbers.
- **G**, **H**, and **R** preview Goblins, Hobgoblins, and Giant Rats. **Shift** with those keys, or **Shift+L**, shows the card and skips the clip. Plain **L** stays the link overlay.

With debug mode off, none of these keys or the button are wired. The board events still fire.

## Files

- `src/debug-tools/debug-mode.ts` reads the address and the `isDev` flag.
- `src/debug-tools/debug-tools.ts` wires the listeners from the board events.
- `src/debug-tools/debug-overlay-listener.ts` hears `OverlayDrawn` and sets up B, L, and D. It reads `heroTurnState().turnHasEnded` to decide whether the step numbers should show.
- `src/debug-tools/every-secret-door.ts` lists secret doors for a debug walk.
- `src/debug-tools/reference-image-picker.ts` loads a local reference image.
- `src/event-handlers/monster-card-preview-listener.ts` binds the card preview keys. `test/event-handlers/monster-card-preview-listener.test.ts` proves G opens a preview.
- `src/main.ts` builds `DebugMode` and, when it is on, calls `listenForBoardEvents`.
