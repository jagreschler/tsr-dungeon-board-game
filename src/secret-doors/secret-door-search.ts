import type { GameContext } from "../contexts/game-context.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { ListSecretDoorsBorderingSpace } from "../queries/list-secret-doors-bordering-space.ts";
import { characterFindsSecretDoor } from "./character-finds-secret-door.ts";
import type { Die } from "./die.ts";
import type { SecretDoorDiscoveries } from "./secret-door-discoveries.ts";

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
  const result: SecretDoorSearchResult = { roll, found, door: match };
  return result;
}
