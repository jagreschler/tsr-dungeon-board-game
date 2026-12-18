# Monster cards

When the Hero ends a move in an uncleared level 1 room, the game draws the top card of the Level 1 monster deck. The deck is the 1981 list of seven cards, shuffled once: Giant Lizard, Giant Rats twice, Goblins twice, Hobgoblins, and Skeleton. The encounter clip plays first, with Skip. Then the card sits on a dimmed board, with the monster name, the six combat numbers, and Roll. The fight is in the monster fight note. Other levels and chambers do not draw.

The picture and the clip are looked up by the card's name. The file is that name in lowercase, with spaces turned into hyphens: `goblins.jpg`, `giant-lizard.mp4`. The same printed card can appear on more than one level, so the file name has no level in it. Every monster in the card list has a clip with that same name. A name that is not in the list has no picture and no clip.

The pieces talk with events. `moveHeroTo` publishes `RoomEntered` with the room on the event bus. `MonsterCardDealer` takes the top card and publishes `MonsterCardDrawn` on the event bus. `MonsterCardPresenter` hears that draw on the bus, looks up the picture and the combat numbers, and asks `MonsterCardOverlay` to show them. On the next turn the dealer publishes `MonsterCardReplayed` on the bus for the card still in play, and the presenter shows it without the clip and without covering the board. The overlay publishes `CardRevealed` on the bus when the card is on screen. A kill, or leaving the room with the card still there, puts that card on the bottom and publishes `MonsterCardReturned` on the bus.

## Files

- `src/models/deck.ts` shuffles and draws. Level 1 monster names are in `src/catalogs/level-1-monster-deck.ts`.
- `src/event-handlers/monster-card-dealer.ts` draws on `RoomEntered` and returns the card when it is killed or left behind.
- `src/presenters/monster-card-presenter.ts` turns a drawn name into a picture.
- `src/catalogs/monster-card-names.ts` is the 1981 monster card list.
- `src/queries/monster-card-assets-query.ts` finds the picture and the clip by name.
- `src/catalogs/monster-combat-values.ts` holds the 1981 numbers. `test/catalogs/monster-combat-values.test.ts` checks those numbers.
- `src/rendering/monster-card-overlay.ts` shows the clip, then the card and Roll.
- `src/event-handlers/monster-card-preview-listener.ts` hears `OverlayDrawn` and binds the debug card preview keys. `test/event-handlers/monster-card-preview-listener.test.ts` proves G opens a preview.
- Pictures and clips live in `public/cards/`.
