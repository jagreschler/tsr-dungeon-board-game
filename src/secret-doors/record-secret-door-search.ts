import type { Board } from "../board/board.ts";
import { SecretDoorFound } from "../events/secret-door-found.ts";
import { SecretDoorSearchFailed } from "../events/secret-door-search-failed.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { Turn } from "../turns/turn.ts";
import type { Die } from "./die.ts";
import type { PlayerSecretDoorRecord } from "./player-secret-door-record.ts";
import { searchSecretDoor } from "./secret-door-search.ts";

export function recordSecretDoorSearch(input: {
  board: Board;
  characterClass: CharacterClass;
  die: Die;
  doors: PlayerSecretDoorRecord;
  spaceIdentifier: string;
  door: SecretDoor;
  playerIdentifier: string;
  turn: Turn;
  events: EventTarget;
}): boolean {
  const result = searchSecretDoor({
    board: input.board,
    characterClass: input.characterClass,
    die: input.die,
    doors: input.doors,
    spaceIdentifier: input.spaceIdentifier,
    door: input.door,
  });
  if (result === undefined) {
    return false;
  }
  input.turn.end();
  input.events.dispatchEvent(
    secretDoorRolled(
      result.found,
      input.playerIdentifier,
      result.roll,
      result.door.fromSpaceIdentifier,
      result.door.toSpaceIdentifier,
    ),
  );
  return true;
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
