# Hero movement

The Hero starts on the Main Staircase. Spaces the Hero can reach glow green. A click on a glow moves the piece there, and the glow is drawn again from the new space.

A move is at most five spaces. Each corridor, room, or chamber counts as one. A door is the link between two spaces, so it does not add a step. A secret door blocks the step until that player has found it. Entering a room or a chamber ends the move. A cleared Level 1 room does not: the hero walks through it the way they walk a corridor. The Main Staircase can be walked through. Another pawn blocks a landing, except on the start space or in a chamber.

The search itself only needs a start space, a step limit, and rules for neighbors, blocked spaces, and spaces that end the walk. The Dungeon rules are passed in. `DungeonSession` holds the board, the Hero, the turn, and the doors. `heroTurnState()` is the piece, the step counts, the doors, and whether the turn has ended. `PlayOverlay` hears `HeroMoved`, `TurnBegan`, and `TurnEnded`. It reads `heroTurnState()`, draws the piece and the glow, and publishes `OverlayDrawn` with the SVG and those step counts. If the landing space is a level 1 room, the session publishes `RoomEntered` with `roomType: "monster"`. The card code listens for that. The session does not draw the card itself.

## Files

- `src/pieces/hero-piece.ts` is the Hero on `main-staircase`.
- `src/pieces/piece.ts` is the small record: who, what kind, and which space.
- `src/movement/list-spaces-a-hero-can-move-to.ts` applies the five-space rules.
- `src/movement/list-neighbor-spaces-a-hero-can-step-to.ts` walks open halls and doors, and found secret doors.
- `src/movement/list-reachable-space-identifiers.ts` is the step search.
- `src/rendering/generate-move-highlights.ts` paints the glow as a circle, a wall outline, or a box.
- `src/rendering/generate-hero-piece.ts` draws the token.
- `src/repositories/board-position-repository.ts` stores each piece id and the space it stands on.
- `src/commands/change-piece-location.ts` writes that space and publishes `HeroMoved` with the piece that moved. A clicked step still uses `moveHeroTo`.
- `src/event-handlers/stop-at-unfound-secret-door.ts` hears that step. `src/queries/space-borders-secret-door.ts` opens that piece's secret doors and checks the new space. `src/commands/end-turn.ts` records that the turn is over and publishes `TurnEnded` when a secret door there is still unfound.
- `src/dungeon-session.ts` is the live rules: move, turn, doors, and the events. It reads the stored space back onto the piece.
- `src/rendering/play-overlay.ts` draws the board, the glow, and the hero. A highlight click calls `moveTo`. It redraws on `HeroMoved`, `TurnBegan`, and `TurnEnded`.
