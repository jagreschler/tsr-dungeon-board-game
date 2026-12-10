import type { GameContext } from "../contexts/game-context.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Die } from "../models/die.ts";
import type { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { characterFindsSecretDoor } from "../queries/character-finds-secret-door.ts";
import { ListSecretDoorsBorderingSpace } from "../queries/list-secret-doors-bordering-space.ts";
import { saveSecretDoorDiscoveries } from "../repositories/secret-door-turn-record-repository.ts";

export type SecretDoorSearchResult = {
  roll: number;
  found: boolean;
  door: SecretDoor;
};

export function searchSecretDoor(search: {
  gameContext: GameContext;
  characterClass: CharacterClass;
  die: Die;
  doors: SecretDoorDiscoveries;
  spaceIdentifier: string;
  door: SecretDoor;
}): SecretDoorSearchResult | undefined {
  const listSecretDoorsBorderingSpaceQuery = new ListSecretDoorsBorderingSpace(
    search.gameContext,
  );
  const bordering = listSecretDoorsBorderingSpaceQuery.execute(
    search.spaceIdentifier,
  );
  const match = bordering.find((candidate) => {
    if (candidate.fromSpaceIdentifier !== search.door.fromSpaceIdentifier) {
      return false;
    }
    if (candidate.toSpaceIdentifier !== search.door.toSpaceIdentifier) {
      return false;
    }
    return search.doors.canSearch(candidate);
  });
  if (match === undefined) {
    return undefined;
  }

  const roll = search.die.roll();
  const found = characterFindsSecretDoor(search.characterClass, roll);
  search.doors.recordSearch({ found, door: match });
  const doorStore = search.gameContext.doorStore;
  saveSecretDoorDiscoveries(doorStore, search.doors);
  const result: SecretDoorSearchResult = { roll, found, door: match };
  return result;
}
