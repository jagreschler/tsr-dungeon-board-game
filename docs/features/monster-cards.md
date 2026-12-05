# Monster cards

When the Hero ends a move in a level 1 room, the game draws the top card of the Level 1 monster deck. The deck is the 1981 list of seven cards, shuffled once: Giant Lizard, Giant Rats twice, Goblins twice, Hobgoblins, and Skeleton. The encounter clip plays first, with Skip. Then the card sits on a dimmed board, with the monster name and the six combat numbers. Close puts that card on the bottom of the deck. Every later entry into a level 1 room draws again. Rooms are not cleared yet. Other levels and chambers do not draw.

The picture and the clip are looked up by the card's name. The file is that name in lowercase, with spaces turned into hyphens: `goblins.jpg`, `giant-lizard.mp4`. The same printed card can appear on more than one level, so the file name has no level in it. Every monster in the card list has a clip with that same name. A name that is not in the list has no picture and no clip.

The pieces talk with events. `DungeonSession` publishes `RoomEntered`. `MonsterCardDealer` takes the top card and publishes `MonsterCardDrawn`. `MonsterCardPresenter` looks up the picture and the combat numbers and asks `MonsterCardOverlay` to show them. The overlay publishes `CardRevealed` when the card is on screen, and `OverlayClosed` when the player closes it. The dealer hears the close and returns the card to the bottom.

## Files

- `src/cards/monster-deck.ts` is the shuffled Level 1 pile.
- `src/cards/monster-card-dealer.ts` draws on `RoomEntered` and returns the card on `OverlayClosed`.
- `src/cards/monster-card-presenter.ts` turns a drawn name into a picture.
- `src/cards/monster-card-names.ts` is the 1981 monster card list.
- `src/cards/lookup-monster-card.ts` finds the picture and the clip by name.
- `src/cards/monster-combat-values.ts` holds the 1981 numbers.
- `src/cards/monster-card-overlay.ts` shows the clip, then the card.
- Pictures and clips live in `public/cards/`.
