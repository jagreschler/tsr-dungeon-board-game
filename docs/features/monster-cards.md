# Monster cards

When the Hero ends a move in an uncleared Level 1, Level 2, Level 3, Level 4, Level 5, or Level 6 room, the game draws the top card of that level's monster deck. The Level 1 deck is the 1981 list of seven cards, shuffled once: Giant Lizard, Giant Rats twice, Goblins twice, Hobgoblins, and Skeleton. The Level 2 deck is Evil Hero, Ghouls twice, Giant Lizard, Giant Spider twice, Hobgoblins, and Cage Trap. The Level 3 deck is Evil Superhero twice, Gargoyle, Giant Snake, Giant Spider, Mummy, Ogre twice, and Werewolf twice. The Level 4 deck is Evil Superhero twice, Giant, Giant Snake, Green Slime twice, Mummy twice, Troll twice, Werewolf, and Cage Trap. The Level 5 deck is Black Pudding twice, Giant twice, Green Slime twice, Purple Worm twice, Troll twice, Vampire, and Witch twice. The Level 6 deck is Black Pudding, Blue Dragon twice, Evil Wizard twice, Purple Worm, Red Dragon, and Vampire twice. The encounter clip plays first, with Skip. Then the card sits on a dimmed board, with the monster name, the six combat numbers, and Roll. A Cage Trap shows `cage-trap.jpg` and Roll, with no combat numbers and no clip. Roll on that card calls `RollCageTrap`. The fight is in the monster fight note. Chambers do not draw.

Each level has its own monster deck. A card drawn in a room goes back into that room's level deck.

The picture and the clip are looked up by the card's name. The file is that name in lowercase, with spaces turned into hyphens: `goblins.jpg`, `giant-lizard.mp4`. The same printed card can appear on more than one level, so the file name has no level in it. Every monster in the card list has a clip with that same name. A name that is not in the list has no picture and no clip.

The pieces talk with events. `MoveHeroTo` publishes `RoomEntered` with the room on the event bus. `MonsterCardDealer` takes the top card and publishes `MonsterCardDrawn` on the event bus. `MonsterCardPresenter` hears that draw on the bus, looks up the picture and the combat numbers, and asks `MonsterCardOverlay` to show them. On the next turn the dealer publishes `MonsterCardReplayed` on the bus for the card still in play, and the presenter shows it without the clip and without covering the board. After a refresh, `RestoreMonsterInPlay` puts the saved monster back once the card listeners are ready, takes that card out of the fresh deck, and publishes `MonsterCardReplayed` with `mustFight`. The overlay publishes `CardRevealed` on the bus when the card is on screen. A kill, or leaving the room with the card still there, puts that card on the bottom and publishes `MonsterCardReturned` on the bus.

## Files

- `src/models/deck.ts` shuffles, draws, and can remove one matching card. Level 1, Level 2, Level 3, Level 4, Level 5, and Level 6 monster names are in `src/catalogs/monster-decks.ts`. `src/factories/monster-decks-factory.ts` builds those decks. `src/queries/monster-deck-for-room-query.ts` picks the deck for a room's level.
- `src/event-handlers/monster-card-dealer.ts` draws on `RoomEntered` and returns the card when it is killed, caged, or left behind.
- `src/queries/saved-monster-in-play-query.ts` returns the saved monster only when the hero is still in that space.
- `src/commands/restore-monster-in-play.ts` puts that monster back after a refresh.
- `src/presenters/monster-card-presenter.ts` turns a drawn name into a picture. A replayed card has no clip, and `mustFight` decides whether it covers the board.
- `src/catalogs/monster-card-names.ts` is the 1981 monster card list.
- `src/queries/monster-card-assets-query.ts` finds the picture and the clip by name.
- `src/catalogs/monster-combat-values.ts` looks up the 1981 numbers. Each monster's numbers live in `src/catalogs/monster-combat-values/`. `src/catalogs/immune.ts` holds `IMMUNE`. `test/catalogs/monster-combat-values.test.ts` checks those numbers.
- `src/rendering/monster-card-overlay.ts` shows the clip, then the card and Roll.
- `src/event-handlers/monster-card-preview-listener.ts` hears `OverlayDrawn` and binds the debug card preview keys. `test/event-handlers/monster-card-preview-listener.test.ts` proves G opens a preview.
- Pictures and clips live in `public/cards/`.
