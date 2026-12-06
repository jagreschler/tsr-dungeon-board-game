# Monster fight

When the Hero enters an uncleared Level 1 room, the monster card is revealed and the Hero must roll. Roll is 2d6. The total kills the monster when it meets or beats the number printed for that hero's class. The card then goes to the bottom of its pile, the room is cleared, and the overlay keeps the result until the hero leaves that space or the next turn starts. A room kill also draws a treasure card. See the treasure cards note.

A miss ends the turn, then the monster rolls 2d6. 2 kills the hero: the same pawn goes back to Start and forgets every secret door it found. 3 is a serious wound and also sends the hero to Start, but found doors stay. 4–6 is a light wound: the hero retreats to the nearest empty corridor, fewest steps and then space id, and loses its next turn. 7–8 stunned and 9–12 missed leave the hero in the room. The same card stays, so the next turn can fight again or walk out. A kill, a serious wound, or a light wound puts the card on the bottom and leaves the room uncleared. Walking out still does that too. A cleared room draws no card and does not stop movement.

Treasure drops are not applied. The attack publishes `MonsterAttacked` with the roll and the result (`Killed`, `SeriousWound`, `LightWound`, `Stunned`, `Missed`) so treasure can listen later. The fight still publishes `MonsterKilled`. A cleared room publishes `RoomCleared`. The card overlay keeps the hero's miss, such as "You missed (4)", and the monster's answer in plain words: "You were killed (2)", "Serious wound (3)", "Light wound (5)", "You are stunned (7)", or "The monster missed you (10)". That result stays up until the next turn starts.

A brown grave marker is drawn on that room from `RoomCleared`. A chamber gets none. See the grave marker note.

## Files

- `src/combat/monster-fight.ts` rolls 2d6 and publishes the hero's result.
- `src/combat/monster-attack.ts` rolls the monster's 2d6 after a miss and publishes `MonsterAttacked`.
- `src/combat/nearest-empty-corridor.ts` picks the light-wound retreat.
- `src/combat/monster-attack-aftermath.ts` sends the hero to Start, forgets doors, or skips the next turn.
- `src/combat/fight-supplies.ts` wires the monster deck, the fight, the treasure dealer, and cleared rooms.
- `src/turns/turn.ts` skips the wounded hero's next turn.
- `src/combat/cleared-rooms.ts` remembers a killed room.
- `src/combat/mount-monster-fight.ts` wires the roll, the deck, and the overlay.
- `src/cards/monster-card-overlay.ts` shows Roll and the result.
- `src/movement/list-spaces-a-hero-can-move-to.ts` lets a cleared room be walked through.
- `src/combat/killing-a-monster-clears-the-room.test.ts` proves a kill.
- `src/combat/missing-a-monster-keeps-the-card.test.ts` proves a monster miss keeps the card.
- `src/combat/killed-hero-returns-to-start.test.ts` proves a roll of 2.
- `src/combat/serious-wound-returns-to-start.test.ts` proves a serious wound.
- `src/combat/light-wound-retreats-and-skips-a-turn.test.ts` proves a light wound.
- `src/combat/stunned-or-missed-stays-in-the-room.test.ts` proves stunned and missed.
- `src/movement/cleared-room-is-walked-through.test.ts` proves the cleared room acts as a corridor.
- `src/rendering/grave-markers.ts` draws the brown marker. The grave marker note lists its tests.
