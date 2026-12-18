# Players section

The play screen lists each player in a compact Players bar in the title area, above the board and clear of the gold total. There is one pawn today, so the list has one player. The button is that player's class. Clicking it drops open the gold total and each treasure card's name and gold. Clicking it again closes the details. With no cards it says "No treasure yet". Open details may cover the board. The closed bar does not.

The panel does not keep its own copy of the cards. It reads `HeroTreasure`. `TreasureFound`, `TreasureDropped`, and `TreasureReclaimed` ask it to read again.

## Files

- `src/models/character-class.ts` is the class: elf, hero, superhero, or wizard.
- `src/models/seated-player.ts` is the pawn, the class, and the treasure.
- `src/dungeon-session.ts` — `players()` is the pawn, the class, and the hero's treasure.
- `src/rendering/players-panel.ts` draws the list and hears `TreasureFound`, `TreasureDropped`, and `TreasureReclaimed`.
- `src/rendering/players-panel-details.ts` draws the gold and the cards. The class stays on the button.
- `src/rendering/play-overlay.ts` mounts the panel with the rest of the play screen.
- `test/rendering/players-panel-lists-each-player.test.ts` proves the list.
- `test/rendering/players-panel-shows-class-and-gold.test.ts` proves a click.
- `test/rendering/players-panel-toggles-player-details.test.ts` proves a second click closes the details.
- `test/rendering/players-panel-shows-found-treasure.test.ts` proves a found card shows up.
