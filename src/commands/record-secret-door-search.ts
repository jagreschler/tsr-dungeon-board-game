import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorFound } from "../events/secret-door-found.ts";
import { SecretDoorSearchFailed } from "../events/secret-door-search-failed.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Die } from "../models/die.ts";
import type { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { EndTurn } from "./end-turn.ts";
import { searchSecretDoor } from "./secret-door-search.ts";

export function recordSecretDoorSearch(input: {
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
    gameContext: input.gameContext,
    characterClass: input.characterClass,
    die: input.die,
    doors: input.doors,
    pieceIdentifier: input.playerIdentifier,
    spaceIdentifier: input.spaceIdentifier,
    door: input.door,
  });
  if (result === undefined) {
    return;
  }
  const endTurnCommand = new EndTurn(input.gameContext);
  endTurnCommand.call();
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
