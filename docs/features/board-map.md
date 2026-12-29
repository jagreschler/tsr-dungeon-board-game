# Board map

The player sees one picture of the 1981 board. Colored rooms, cream chambers, gold corridors, and the Main Staircase circle sit on a stone floor. An ordinary door is a dark dot on the wall between two spaces. A secret door is a link in the data and stays off the picture. Hovering a space shows its name. A numbered room also names the color stored in its id (caramel, green, orange, purple, red, or blue) and its level. A corridor shows neither. Long chamber names wrap and shrink so they stay inside the room walls.

The board is a list of spaces plus a list of links. A space is a room, a chamber, a corridor, or the Main Staircase. Only a room has a level, 1 through 6. The Main Staircase is the start, and it is safe. A link is one connection with a kind: an open hall, an ordinary door, or a secret door. `buildBoard` stores that link in both directions.

The traced numbers live under `src/catalogs/map-data/`. `dungeon-traces.ts` gathers the spaces. `board-links.ts` gathers the open halls, doors, and secret doors. `dungeonBoard` turns those into the graph. `dungeonLayout` holds where each space sits.

`placeBoard` says the board is about to be drawn (`BoardDrawing`), asks `PlayOverlay` for the SVG, puts it on the page, then says the board is drawn (`BoardDrawn`). `GenerateBoard` paints the floor, each space (`appendSpaceShape`), and the ordinary door dots (`appendDoorMarkers`).

## Files

- `src/models/space.ts` is a room or any other space.
- `src/factories/space-factory.ts` builds a room or any other space.
- `src/models/connection.ts` is one link and its kind.
- `src/factories/board-factory.ts` makes the graph and writes both directions.
- `src/catalogs/dungeon-board.ts` and `src/catalogs/dungeon-layout.ts` are the live map.
- `src/queries/connected-spaces-query.ts` is `ConnectedSpacesQuery`. Its `call` lists every space linked to the start, including the start.
- `src/rendering/generate-board.ts` draws the SVG.
- `src/rendering/place-board.ts` mounts it and publishes the board events.
- `src/presenters/space-presenter.ts` is the hover text.
- `src/queries/space-query.ts` finds a space by identifier.
- `src/queries/start-space-identifier-query.ts` finds the start space identifier.
- `src/queries/space-placement-query.ts` finds where a space sits.
- `src/queries/spaces-by-kind-query.ts` lists spaces of one kind.
- `src/queries/monster-room-query.ts` says whether a space is a Level 1 or Level 2 room.
- `src/rendering/append-chamber-label.ts` writes a chamber name inside its walls.
