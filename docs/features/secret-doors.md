# Secret doors

A secret door stays shut until the player standing next to it searches. Searching is how you end a turn without moving. The game rolls one die. An Elf finds it on 1–4. A Hero, Superhero, or Wizard finds it on 1–2. A miss can be tried again next turn. A find does not open the door until the next turn, and only for the player who found it. After that it works like an ordinary door: the link does not cost a step.

The live pawn is a Hero. Who discovered each secret door is saved in `localStorage` under `dungeon.secret-door-discoverers`. Whether this player already searched this turn, and which finds have not opened yet, are saved separately under `dungeon.secret-door-turn-records`. A reload after a miss does not offer another roll until the next turn.

Chamber fights, death, and the Secret Door treasure card are not in the game yet, so those parts of the rule are not wired.

## Files

- `src/queries/character-finds-secret-door.ts` is the die rule: Elf 1–4, everyone else 1–2. `src/models/die.ts` is the game's die.
- `src/queries/list-secret-doors-bordering-space.ts` lists the secret doors on the edge of a space. `src/commands/secret-door-search.ts` rolls for one of them and hands the result to the player's record. `src/commands/record-secret-door-search.ts` records that roll. `canSearch` says whether that player may still search it.
- `src/models/secret-doors-found.ts` is the shared map of each door to the players who found it. It sits on `GameContext` as `secretDoorsFound` and saves through the discoverers repository.
- `src/models/secret-door-discoveries.ts` is still one player's turn: whether they already searched, and which finds stay shut until the next turn. It only holds that state. `src/repositories/secret-door-turn-record-repository.ts` saves and loads it. `src/commands/reset-secret-door-turn.ts` clears it. `src/event-handlers/reset-secret-door-turn-listener.ts` hears `TurnBegan` and runs that command. `src/models/secret-door-list.ts` names a door. `src/queries/secret-door-discoverers.ts` lists the doors one player has found.
- `src/rendering/secret-door-search-panel.ts` shows the Search button, the roll, and doors this player has found. `src/rendering/secret-door-search-controls.ts` builds those controls. `src/rendering/mount-secret-door-search.ts` mounts the panel.
- `src/rendering/found-secret-door-marks.ts` draws a found door on the board for the current player.
- `src/models/turn.ts` only remembers whether the turn is over and whether the next one is skipped. `EndTurn` records the end and publishes `TurnEnded`. `src/commands/begin-turn.ts` starts the next one and publishes `TurnBegan`. `src/rendering/turn-panel.ts` hears `TurnEnded` and shows Next turn, then hears `TurnBegan` and hides it. `test/commands/begin-turn.test.ts` proves a normal begin and a skipped turn. `test/rendering/the-next-turn-button-follows-the-turn.test.ts` proves the button.
- `src/dungeon-session.ts` publishes `SecretDoorFound` or `SecretDoorSearchFailed`, and passes only this player's open doors into movement.
