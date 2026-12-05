# Monster fight

When the Hero enters an uncleared Level 1 room, the monster card is revealed and the Hero must roll. Roll is 2d6. The total kills the monster when it meets or beats the number printed for that hero's class. The card then goes to the bottom of its pile, the room is cleared, and the overlay keeps the result until the hero leaves that space or the next turn starts. There is no treasure yet.

A miss ends the turn as well. The same card stays in the room. On the next turn the Hero may roll again or walk out. Walking out puts the card on the bottom and leaves the room uncleared, so a later entry draws a new card. A cleared room draws no card and does not stop movement.

The fight publishes `MonsterKilled`. A cleared room publishes `RoomCleared`.

## Files

- `src/combat/monster-fight.ts` rolls 2d6 and publishes the result.
- `src/combat/cleared-rooms.ts` remembers a killed room.
- `src/combat/mount-monster-fight.ts` wires the roll, the deck, and the overlay.
- `src/cards/monster-card-overlay.ts` shows Roll and the result.
- `src/movement/list-spaces-a-hero-can-move-to.ts` lets a cleared room be walked through.
- `src/combat/killing-a-monster-clears-the-room.test.ts` proves a kill.
- `src/combat/missing-a-monster-keeps-the-card.test.ts` proves a miss.
- `src/movement/cleared-room-is-walked-through.test.ts` proves the cleared room acts as a corridor.
