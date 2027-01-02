# Treasure cards

Killing a monster in a room draws one treasure card from that room's level and gives it to the hero. The hero's gold is the sum of those cards. A chamber kill draws nothing. Magic Sword, ESP Medallion, Crystal Ball, and the Secret Door Card are only gold for now. Their powers are not in the game yet.

When a monster strikes back, the hero drops cards into that room. The next kill there gives those cards back and publishes `TreasureReclaimed`. A room kill still draws one new card and publishes `TreasureFound` for that draw only. A chamber kill publishes `TreasureReclaimed` and no `TreasureFound`. The overlay says the hero picked the dropped cards back up and lists them. See the monster fight note.

The picture is that card's name, lowercase, with spaces turned into hyphens: `sack-of-gold.jpg`. The Secret Door Card picture is `secret-door.jpg`. The card has a gold border, and the name and gold value sit on the blank band. The hero's gold total stays in the corner. A click on the treasure overlay closes it. The next turn or a move still closes it too.

The hero's cards are saved every time they change, and they are read back when the game loads. `TreasureFound`, `TreasureDropped`, and `TreasureReclaimed` tell a listener to save. `HeroTreasure` does not know about storage.

When a treasure is found, `SaveTreasureDecks` saves the cards still left in each level's deck. On the next load, `createTreasureDecks` builds those decks from the saved cards in the same order. Missing or damaged saves get freshly shuffled decks.

## Files

- `src/models/deck.ts` shuffles and draws for monsters and treasure. `availableCards` copies the cards still in the deck.
- `src/catalogs/treasure-cards.ts` is the 1981 list by level. `src/catalogs/treasure-card-pile.ts` builds those lists, and `src/catalogs/treasure-decks.ts` shuffles one deck per level.
- `src/factories/treasure-decks-factory.ts` builds decks from the saved cards, or shuffles new ones when nothing valid is saved.
- `src/repositories/treasure-decks-repository.ts` saves the available cards for all six levels under `dungeon.treasure-decks`.
- `src/commands/save-treasure-decks.ts` writes those available cards. `src/event-handlers/save-treasure-decks-listener.ts` hears `TreasureFound` and calls that command.
- `src/commands/reclaim-dropped-treasure.ts` gives back cards dropped in that space and publishes `TreasureReclaimed` when there are any. `call` takes the space id.
- `src/commands/discover-new-treasure.ts` draws one card in a room and publishes `TreasureFound`. A chamber draws nothing. `call` takes the space id. The two commands do not call each other.
- `src/event-handlers/reclaim-dropped-treasure-listener.ts` and `src/event-handlers/discover-new-treasure-listener.ts` hear `MonsterKilled` and call those commands.
- `src/events/treasure-found.ts`, `src/events/treasure-dropped.ts`, and `src/events/treasure-reclaimed.ts` are those events.
- `src/repositories/dropped-treasure.ts` keeps those dropped cards by room. It reads `droppedTreasureStore` from `GameContext`.
- `src/models/hero-treasure.ts` holds the cards and the gold total. It is a service on `GameContext`, as are the board, the treasure decks, and the dropped pile. A drop takes the cheapest ones out.
- `src/factories/hero-treasure-factory.ts` makes a `HeroTreasure` and has it receive each saved card.
- `src/repositories/hero-treasure-repository.ts` saves those cards under `dungeon.hero-treasure`. Missing, empty, or corrupt data reads as no cards.
- `src/commands/save-hero-treasure.ts` writes the cards the hero holds. `src/event-handlers/save-hero-treasure-listener.ts` hears the three treasure events and calls that command.
- `src/presenters/treasure-card-presenter.ts` shows the new card and the reclaimed-cards message. `src/rendering/treasure-card-overlay.ts` draws that overlay and closes it on a click. `src/rendering/hero-gold-total.ts` shows the total.
- `test/rendering/clicking-the-treasure-card-closes-it.test.ts` proves a click on the card closes the overlay after a room kill.
- `test/event-handlers/treasure-card-dealer.test.ts` proves a room kill, a chamber kill, and a card leaving the deck.
- `test/commands/reclaiming-dropped-cards-gives-them-back.test.ts` proves dropped cards come back.
- `test/commands/discovering-treasure-in-a-room-draws-a-card.test.ts` proves a room draws one card.
- `test/commands/a-chamber-draws-no-treasure.test.ts` proves a chamber draws nothing.
- `test/event-handlers/killed-room-monster-deals-a-treasure-card.test.ts` proves a kill deals nothing until the listener is hearing it.
- `test/event-handlers/killed-monster-returns-dropped-cards.test.ts` proves a kill returns dropped cards.
- `test/event-handlers/next-kill-collects-dropped-cards.test.ts` proves a room kill also returns dropped cards.
- `test/event-handlers/chamber-kill-collects-only-dropped-cards.test.ts` proves a chamber kill returns only those cards.
- `test/event-handlers/room-kill-returns-dropped-cards-and-a-new-card.test.ts` proves the hero holds both, and both events are published.
- `test/presenters/showing-a-found-treasure-card.test.ts` proves the picture and the gold total.
- `test/repositories/hero-treasure-survives-reload.test.ts` proves a room kill's card is still held after a reload.
- `test/repositories/treasure-the-hero-dropped-stays-dropped-after-reload.test.ts` proves a dropped card stays dropped, and is not copied back.
- `test/repositories/reclaimed-treasure-survives-reload.test.ts` proves reclaimed cards stay held, and the dropped pile is empty.
- `test/repositories/corrupt-hero-treasure-repository-starts-empty.test.ts` proves missing or corrupt data starts with no cards.
- `test/the-dungeon-opens-with-the-saved-treasure.test.ts` proves `openDungeon` reads the saved gold.
- `test/repositories/treasure-decks-survive-reload.test.ts` proves a reload keeps the remaining cards in order, and an emptied level stays empty.
- `test/repositories/corrupt-treasure-decks-repository-starts-with-full-decks.test.ts` proves missing or damaged saves start with full decks.
- `test/the-dungeon-opens-with-the-saved-treasure-decks.test.ts` proves `openDungeon` uses the saved decks.
