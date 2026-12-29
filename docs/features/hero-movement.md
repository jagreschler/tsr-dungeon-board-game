# Hero movement

The Hero starts on the Main Staircase. Spaces the Hero can reach glow green. A click on a glow moves the piece there, and the glow is drawn again from the new space.

A move is at most five spaces. Each corridor, room, or chamber counts as one. A door is the link between two spaces, so it does not add a step. A secret door blocks the step until that player has found it. Entering a room or a chamber ends the move. A cleared Level 1 room does not: the hero walks through it the way they walk a corridor. The Main Staircase can be walked through. Another pawn blocks a landing, except on the start space or in a chamber.

The search itself only needs a start space, a step limit, and rules for neighbors, blocked spaces, and spaces that end the walk. The Dungeon rules are passed in. `DungeonSession` holds the board, the Hero, the turn, and the doors. `heroTurnState()` is the piece, the spaces the hero can move to, the doors, and whether the turn has ended. `PlayOverlay` hears `HeroMoved`, `TurnBegan`, and `TurnEnded`. It reads `heroTurnState()`, draws the piece and the glow, and publishes `OverlayDrawn`. If the landing space is a Level 1 or Level 2 room, `MoveHeroTo` publishes `RoomEntered` with `roomType: "monster"` on the event bus. The card code listens for that. The session does not draw the card itself.

## Files

- `src/models/hero-piece.ts` is the Hero on `main-staircase`.
- `src/models/piece.ts` is the small record: who, what kind, and which space.
- `src/factories/piece-factory.ts` makes a piece, and makes the moved copy when a piece goes to another space.
- `src/queries/spaces-a-hero-can-move-to-query.ts` is `SpacesAHeroCanMoveToQuery`. Its `call` applies the five-space rules and returns the step counts.
- `src/queries/neighbor-spaces-a-hero-can-step-to-query.ts` is `NeighborSpacesAHeroCanStepToQuery`. Its `call` walks open halls and doors, and found secret doors.
- `src/queries/reachable-spaces-query.ts` is `ReachableSpacesQuery`. Its `call` is the step search.
- `src/rendering/generate-move-highlights.ts` paints the glow as a circle, a wall outline, or a box.
- `src/rendering/generate-hero-piece.ts` draws the token.
- `src/repositories/board-position-repository.ts` stores each piece id and the space it stands on.
- `src/queries/saved-space-query.ts` is `SavedSpaceQuery`. Its `call` returns the saved space when that space is still on the board.
- `src/commands/change-piece-location.ts` writes that space and publishes `HeroMoved` with the piece that moved. A clicked step still uses `MoveHeroTo`.
- `src/event-handlers/stop-at-unfound-secret-door.ts` hears that step and calls `StopAtSecretDoor`. `src/commands/stop-at-secret-door.ts` asks `src/queries/adjacent-secret-doors-query.ts` (`AdjacentSecretDoorsQuery`) and `src/queries/searchable-secret-doors-query.ts` (`SearchableSecretDoorsQuery`), then calls `src/commands/end-turn.ts` when one of those doors is still searchable.
- `src/presenters/hero-turn-presenter.ts` bundles the move list, the searchable secret doors, and the found secret doors into the snapshot `heroTurnState()` returns.
- `src/dungeon-session.ts` is the live rules: move, turn, doors, and the events. It reads the stored space back onto the piece.
- `src/rendering/play-overlay.ts` draws the board, the glow, and the hero. A highlight click calls `moveTo`. It redraws on `HeroMoved`, `TurnBegan`, and `TurnEnded`.
- `test/queries/saved-space-query.test.ts` proves the saved space is returned only when it is on the board.
- `test/repositories/hero-position-survives-reload.test.ts` proves the hero stays on the space they moved to after a reload.
- `test/repositories/a-saved-space-missing-from-the-board-starts-the-hero-at-start.test.ts` proves a saved space that is gone starts the hero on the Main Staircase.
- `test/the-dungeon-opens-with-the-hero-on-its-saved-space.test.ts` proves `openDungeon` places the hero on the saved space.
