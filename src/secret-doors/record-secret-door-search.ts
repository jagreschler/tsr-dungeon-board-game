import type { Board } from "../board/board.ts";
import { EndTurn } from "../commands/end-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorFound } from "../events/secret-door-found.ts";
import { SecretDoorSearchFailed } from "../events/secret-door-search-failed.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { Die } from "./die.ts";
import type { SecretDoorDiscoveries } from "./secret-door-discoveries.ts";
import { searchSecretDoor } from "./secret-door-search.ts";

export function recordSecretDoorSearch(input: {
  board: Board;
  characterClass: CharacterClass;
  die: Die;
  doors: SecretDoorDiscoveries;
  spaceIdentifier: string;
  door: SecretDoor;
  playerIdentifier: string;
  gameContext: GameContext;
  events: EventTarget;
}): void {
  const result = searchSecretDoor({
    board: input.board,
    characterClass: input.characterClass,
    die: input.die,
    doors: input.doors,
    spaceIdentifier: input.spaceIdentifier,
    door: input.door,
  });
  if (result === undefined) {
    return;
  }
  const endTurnCommand = new EndTurn(input.gameContext);
  endTurnCommand.execute();
  input.events.dispatchEvent(
    secretDoorRolled(
      result.found,
      input.playerIdentifier,
      result.roll,
      result.door.fromSpaceIdentifier,
      result.door.toSpaceIdentifier,
    ),
  );
}

function secretDoorRolled(
  found: boolean,
  playerIdentifier: string,
  roll: number,
  fromSpaceIdentifier: string,
  toSpaceIdentifier: string,
): Event {
  if (found === true) {
    return new SecretDoorFound(
      playerIdentifier,
      roll,
      fromSpaceIdentifier,
      toSpaceIdentifier,
    );
  }
  return new SecretDoorSearchFailed(
    playerIdentifier,
    roll,
    fromSpaceIdentifier,
    toSpaceIdentifier,
  );
}
