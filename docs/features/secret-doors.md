# Secret doors

A secret door stays shut until the player standing next to it searches. Searching is how you end a turn without moving. The game rolls one die. An Elf finds it on 1–4. A Hero, Superhero, or Wizard finds it on 1–2. A miss can be tried again next turn. A find does not open the door until the next turn, and only for the player who found it. After that it works like an ordinary door: the link does not cost a step.

The live pawn is a Hero. Who discovered each secret door is saved in `localStorage` under `dungeon.secret-door-discoverers`. Whether this turn already searched, and which finds have not opened yet, are saved with the turn under `dungeon.turn`. A reload during the turn does not offer another roll. A reload after the turn has ended restores that saved turn.

Chamber fights, death, and the Secret Door treasure card are not in the game yet, so those parts of the rule are not wired.

## Files

- `src/queries/character-finds-secret-door.ts` is the die rule: Elf 1–4, everyone else 1–2. `src/models/die.ts` is the game's die.
- `src/queries/list-adjacent-secret-doors.ts` lists the secret doors beside a space. `src/commands/secret-door-search.ts` rolls for one of them. `src/commands/save-secret-door-search.ts` writes that roll: the turn has searched, and a find stays shut until next turn. `src/commands/record-secret-door-search.ts` ends the turn and publishes the roll. `canSearch` says whether that player may still search it.
- `src/models/secret-doors-found.ts` is the shared map of each door to the players who found it. It sits on `GameContext` as `secretDoorsFound` and saves through the discoverers repository.
- `src/queries/known-secret-doors.ts` lists every secret door a piece has found, including one found this turn. `src/queries/usable-secret-doors.ts` lists the secret doors a piece found on an earlier turn. A find from this turn stays off that list. `src/models/secret-door-discoveries.ts` is one player's found doors. The caller passes the current `Turn` when it asks whether this turn already searched, or which finds stay shut. `src/repositories/turn-repository.ts` saves and loads that turn. `src/models/secret-door-list.ts` names a door. `src/queries/secret-door-discoverers.ts` lists the doors one player has found.
- `src/rendering/secret-door-search-panel.ts` shows the Search button, the roll, and doors this player has found. `src/rendering/secret-door-search-controls.ts` builds those controls. `src/rendering/mount-secret-door-search.ts` mounts the panel.
- `src/rendering/found-secret-door-marks.ts` draws a found door on the board for the current player.
- `src/models/turn.ts` is this turn only: whether it has ended, whether the player already searched, and the secret doors found this turn. Skips live on `src/models/seated-player.ts` because they outlast one turn. `src/commands/skip-next-turn.ts` adds a skip. `EndTurn` records the end and publishes `TurnEnded`. `src/commands/begin-turn.ts` replaces the turn and publishes `TurnBegan`, or uses up a skip and publishes nothing. `src/rendering/turn-panel.ts` hears `TurnEnded` and shows Next turn, then hears `TurnBegan` and hides it. `test/commands/begin-turn.test.ts` proves a normal begin and a skipped turn. `test/commands/a-new-turn-lets-the-player-search-again.test.ts` proves a new turn can search, and a reload during the turn keeps the search. `test/rendering/the-next-turn-button-follows-the-turn.test.ts` proves the button.
- `src/dungeon-session.ts` publishes `SecretDoorFound` or `SecretDoorSearchFailed`, and passes only this player's open doors into movement.
