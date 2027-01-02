# Monster fight

When the Hero enters an uncleared Level 1 room, the monster card is revealed and the Hero must roll. Roll is 2d6. The total kills the monster when it meets or beats the number printed for that hero's class. The card then goes to the bottom of its pile, the room is cleared, and the overlay keeps the result until the hero leaves that space or the next turn starts. After the fight result is showing, a click on that overlay closes it. A click before the roll leaves the card up, so Roll and Skip still work. A room kill also draws a treasure card. See the treasure cards note.

A miss, then the monster rolls 2d6, and that strike ends the turn. 2 kills the hero: the same pawn goes back to Start and forgets every secret door it found. 3 is a serious wound and also sends the hero to Start, but found doors stay. 4–6 is a light wound: the hero retreats to the nearest empty corridor, fewest steps and then space id, and loses its next turn. 7–8 stunned and 9–12 missed leave the hero in the room. The same card stays, so the next turn can fight again or walk out. A kill, a serious wound, or a light wound puts the card on the bottom and leaves the room uncleared. Walking out still does that too. A cleared room draws no card and does not stop movement.

When the monster strikes back, the hero drops treasure cards they hold. A kill (2) drops every card. A serious wound (3) drops half, rounded up. A light wound or a stun (4–8) drops one card. A miss drops nothing. The cheapest cards go first. A special card counts only by its gold value. Those cards stay in that room, under that monster, until the next kill there. That kill collects the dropped cards and, in a room, the usual treasure draw. A chamber kill collects only the dropped cards. Drops are saved, so they are still there after a reload.

The attack publishes one event per roll: `HeroKilled`, `HeroSeriouslyWounded`, `HeroLightlyWounded`, `HeroStunned`, or `HeroUnharmed`. A drop publishes `TreasureDropped`. Picking those cards back up publishes `TreasureReclaimed`, listing each card and the new gold total. `TreasureFound` is only the newly drawn card. A room kill with drops publishes both. A chamber kill publishes only `TreasureReclaimed`. The two commands do not call each other, and neither depends on which listener runs first. A hit publishes `MonsterKilled`. A miss publishes `MonsterSurvived`. `MarkRoomCleared` records a space that was not already cleared and publishes `RoomCleared`. `MarkRoomClearedListener` hears the kill and calls that command. A second kill there publishes nothing more. The card overlay keeps the hero's miss, such as "You missed (4)", and the monster's answer in plain words: "You were killed (2)", "Serious wound (3)", "Light wound (5)", "You are stunned (7)", or "The monster missed you (10)". That result stays up until the next turn starts. The treasure overlay says the hero picked the dropped cards back up and lists them.

A brown grave marker is drawn on that room from `RoomCleared`. A chamber gets none. See the grave marker note.

## Files

- `src/commands/hero-attack-monster.ts` — the constructor takes `GameContext`. `call` takes the hero's class and rolls 2d6. A hit publishes `MonsterKilled` on the event bus. A miss publishes `MonsterSurvived` on the event bus. It does nothing when the turn has already ended.
- `src/events/event-bus.ts` is that shared bus.
- `src/events/monster-survived.ts` is the monster surviving the hero's swing.
- `src/commands/attack-hero.ts` — the constructor takes `GameContext`. `AttackHero.call` rolls the monster's 2d6.
- `src/factories/hero-attacked-event-factory.ts` builds the wound event for that roll.
- `src/contexts/game-context.ts` is the die and the event bus. It holds services only, not commands.
- `src/event-handlers/respond-to-hero-attack-listener.ts` — `RespondToHeroAttackListener` takes that context, builds `AttackHero`, hears `MonsterSurvived` on the bus, and calls the command. The wound goes on the event bus. `test/event-handlers/a-miss-rolls-the-monsters-strike.test.ts` proves a miss rolls that strike.
- `src/events/hero-killed.ts`, `src/events/hero-seriously-wounded.ts`, `src/events/hero-lightly-wounded.ts`, `src/events/hero-stunned.ts`, and `src/events/hero-unharmed.ts` are those rolls.
- `src/queries/nearest-empty-corridor-query.ts` is `NearestEmptyCorridorQuery`. Its `call` picks the light-wound retreat.
- `src/event-handlers/treasure-drop-listener.ts` hears a kill, a serious wound, a light wound, or a stun, builds `TreasureDrop` from the session context, and drops the cards.
- `src/commands/forget-secret-doors.ts` clears the killed hero's finds and the secret doors found this turn. `src/event-handlers/forget-secret-doors-listener.ts` hears `HeroKilled` and calls that command.
- `src/commands/skip-next-turn.ts` adds one skipped turn. `src/event-handlers/skipped-turn-listener.ts` hears `HeroLightlyWounded` and calls that command.
- `src/commands/send-hero-to-start.ts` moves the hero to Start. `src/event-handlers/send-hero-to-start-listener.ts` hears `HeroKilled` and `HeroSeriouslyWounded` and calls that command.
- `src/commands/retreat-hero-to-corridor.ts` moves the hero to the nearest empty corridor. `src/event-handlers/retreat-hero-to-corridor-listener.ts` hears `HeroLightlyWounded` and calls that command.
- `src/factories/prepare-dungeon-session.ts` puts the board, the treasure decks, the hero's cards, the dropped pile, and the cleared-room list on `GameContext`. `src/event-handlers/register-event-handlers.ts` passes that `GameContext` to `TreasureDropListener` and to `RespondToHeroAttackListener`. `ReclaimDroppedTreasureListener` and `DiscoverNewTreasureListener` hear `MonsterKilled` and call `ReclaimDroppedTreasure` and `DiscoverNewTreasure`. `MarkRoomClearedListener` hears that kill and calls `MarkRoomCleared`. With no store passed in, each save uses a `MemoryStore`.
- `src/commands/treasure-drop.ts` takes the cheapest cards from the hero.
- `src/repositories/dropped-treasure.ts` keeps dropped cards by room until the next kill there. It reads `droppedTreasureStore` from `GameContext`.
- `src/models/hero-treasure.ts` holds the cards the Players section reads.
- `src/events/battle-concluded.ts` fires when the battle is over: after a kill, or after the monster's strike back. `src/event-handlers/end-turn-after-battle-listener.ts` builds `EndTurn` and calls it on `BattleConcluded`. `test/commands/an-ended-turn-allows-no-attack.test.ts` proves an ended turn allows no attack. `test/event-handlers/a-miss-ends-the-turn-after-the-monster-strikes.test.ts` proves the strike is heard before the turn ends. `test/event-handlers/a-room-kill-is-settled-before-the-turn-ends.test.ts` proves the room, the new card, and the dropped cards are settled first.
- `src/models/seated-player.ts` remembers how many turns to skip. `src/commands/begin-turn.ts` uses one skip up, or starts a new turn and publishes `TurnBegan`. `test/commands/begin-turn.test.ts` proves both.
- `src/repositories/cleared-rooms.ts` remembers a killed room. It takes `clearedRoomStore` and does not listen.
- `src/commands/mark-room-cleared.ts` records a newly cleared space and publishes `RoomCleared`.
- `src/event-handlers/mark-room-cleared-listener.ts` hears `MonsterKilled` and calls that command.
- `src/rendering/mount-monster-fight.ts` wires the roll, the deck, and the overlay. When Attack is clicked it builds `HeroAttackMonster` from the session context and calls it. `src/rendering/monster-attack-words.ts` builds the result sentence.
- `src/rendering/monster-card-overlay.ts` shows Roll and the result. `src/rendering/dismiss-monster-card-after-fight.ts` closes that overlay on a click once the fight result is showing.
- `test/rendering/clicking-the-monster-card-after-a-kill-closes-it.test.ts` proves a click after a kill closes the overlay.
- `test/rendering/clicking-the-monster-card-before-rolling-keeps-it.test.ts` proves a click before the roll leaves the card and Roll.
- `src/queries/spaces-a-hero-can-move-to-query.ts` lets a cleared room be walked through.
- `test/rendering/killing-a-monster-clears-the-room.test.ts` proves a kill.
- `test/rendering/missing-a-monster-keeps-the-card.test.ts` proves a monster miss keeps the card.
- `test/event-handlers/killed-hero-goes-back-to-start.test.ts` proves a killed hero goes back to Start.
- `test/event-handlers/killed-hero-forgets-secret-doors.test.ts` proves a killed hero forgets found doors.
- `test/event-handlers/wounded-hero-skips-the-next-turn.test.ts` proves a light wound skips the next turn.
- `test/event-handlers/light-wound-retreats-to-a-corridor.test.ts` proves a light wound retreats to the nearest empty corridor.
- `test/rendering/killed-hero-returns-to-start.test.ts` proves a roll of 2.
- `test/rendering/serious-wound-returns-to-start.test.ts` proves a serious wound.
- `test/rendering/light-wound-retreats-and-skips-a-turn.test.ts` proves a light wound.
- `test/rendering/stunned-or-missed-stays-in-the-room.test.ts` proves stunned and missed.
- `test/event-handlers/serious-wound-drops-the-cheapest-half.test.ts` proves a serious wound drops half, cheapest first.
- `test/event-handlers/light-wound-drops-one-card.test.ts` proves a light wound drops one card.
- `test/event-handlers/next-kill-collects-dropped-cards.test.ts` proves the next room kill collects the drop plus the usual draw.
- `test/event-handlers/room-kill-returns-dropped-cards-and-a-new-card.test.ts` proves a room kill returns the dropped cards and the new card, and publishes both events.
- `test/event-handlers/chamber-kill-collects-only-dropped-cards.test.ts` proves a chamber kill collects only the drop.
- `test/queries/cleared-room-is-walked-through.test.ts` proves the cleared room acts as a corridor.
- `src/rendering/grave-markers.ts` draws the brown marker. The grave marker note lists its tests.
