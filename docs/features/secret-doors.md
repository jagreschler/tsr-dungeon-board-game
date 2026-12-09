# Secret doors

A secret door stays shut until the player standing next to it searches. Searching is how you end a turn without moving. The game rolls one die. An Elf finds it on 1–4. A Hero, Superhero, or Wizard finds it on 1–2. A miss can be tried again next turn. A find does not open the door until the next turn, and only for the player who found it. After that it works like an ordinary door: the link does not cost a step.

The live pawn is a Hero. Who discovered each secret door is saved in `localStorage` under `dungeon.secret-door-discoverers`. Whether this player already searched this turn, and which finds have not opened yet, are saved separately under `dungeon.secret-door-turn-records`. A reload after a miss does not offer another roll until the next turn.

Chamber fights, death, and the Secret Door treasure card are not in the game yet, so those parts of the rule are not wired.

## Files

- `src/secret-doors/character-finds-secret-door.ts` is the die rule: Elf 1–4, everyone else 1–2.
- `src/secret-doors/secret-door-search.ts` rolls for one door and hands the result to the player's record.
- `src/secret-doors/secret-door-discoveries.ts` is the secret doors one player has discovered. It reads `doorStore` from `GameContext`. One search writes that they searched and any door found for next turn. On `TurnBegan` it promotes those finds and clears the search. The same store holds the turn record.
- `src/secret-doors/secret-door-search-panel.ts` shows the Search button, the roll, and doors this player has found.
- `src/secret-doors/found-secret-door-marks.ts` draws a found door on the board for the current player.
- `src/turns/turn.ts` is the turn. The session ends it beside a secret door or after a search, and the Next turn button starts another.
- `src/dungeon-session.ts` publishes `SecretDoorFound` or `SecretDoorSearchFailed`, and passes only this player's open doors into movement.
