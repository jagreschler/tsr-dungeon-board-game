import type { GameContext } from "../contexts/game-context.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Die } from "../models/die.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { CanSearchSecretDoor } from "../queries/can-search-secret-door.ts";
import { characterFindsSecretDoor } from "../queries/character-finds-secret-door.ts";
import { ListAdjacentSecretDoors } from "../queries/list-adjacent-secret-doors.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";
import { SaveSecretDoorSearch } from "./save-secret-door-search.ts";

export type SecretDoorSearchResult = {
  roll: number;
  found: boolean;
  door: SecretDoor;
};

export function searchSecretDoor(search: {
  gameContext: GameContext;
  characterClass: CharacterClass;
  die: Die;
  pieceIdentifier: string;
  spaceIdentifier: string;
  door: SecretDoor;
}): SecretDoorSearchResult | undefined {
  const gameContext = search.gameContext;
  const turn = gameContext.turn;
  const listAdjacentSecretDoorsQuery = new ListAdjacentSecretDoors(
    gameContext,
  );
  const bordering = listAdjacentSecretDoorsQuery.call(
    search.spaceIdentifier,
  );
  const canSearchSecretDoorQuery = new CanSearchSecretDoor(gameContext);
  const match = bordering.find((candidate) => {
    if (candidate.fromSpaceIdentifier !== search.door.fromSpaceIdentifier) {
      return false;
    }
    if (candidate.toSpaceIdentifier !== search.door.toSpaceIdentifier) {
      return false;
    }
    const canSearch = canSearchSecretDoorQuery.call(
      search.pieceIdentifier,
      candidate,
    );
    return canSearch === true;
  });
  if (match === undefined) {
    return undefined;
  }

  const roll = search.die.roll();
  const found = characterFindsSecretDoor(search.characterClass, roll);
  const saveSecretDoorSearch = new SaveSecretDoorSearch(gameContext);
  saveSecretDoorSearch.call(search.pieceIdentifier, { found, door: match });
  const doorStore = gameContext.doorStore;
  writeTurnToStore(doorStore, turn);
  const result: SecretDoorSearchResult = { roll, found, door: match };
  return result;
}
