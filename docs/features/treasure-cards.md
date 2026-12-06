# Treasure cards

Killing a monster in a room draws one treasure card from that room's level and gives it to the hero. The hero's gold is the sum of those cards. A chamber kill draws nothing. Magic Sword, ESP Medallion, Crystal Ball, and the Secret Door Card are only gold for now. Their powers, and dropping treasure when a monster strikes back, are not in the game yet.

The picture is that card's name, lowercase, with spaces turned into hyphens: `sack-of-gold.jpg`. The Secret Door Card picture is `secret-door.jpg`. The card has a gold border, and the name and gold value sit on the blank band. The hero's gold total stays in the corner.

## Files

- `src/cards/deck.ts` shuffles and draws for monsters and treasure.
- `src/cards/treasure-cards.ts` is the 1981 list by level.
- `src/cards/treasure-card-dealer.ts` listens for `MonsterKilled` and publishes `TreasureFound`.
- `src/cards/hero-treasure.ts` holds the cards and the gold total.
- `src/cards/treasure-card-presenter.ts` shows the picture. `src/rendering/hero-gold-total.ts` shows the total.
- `src/cards/treasure-card-dealer.test.ts` proves a room kill, a chamber kill, and a card leaving the deck.
- `src/cards/showing-a-found-treasure-card.test.ts` proves the picture and the gold total.
