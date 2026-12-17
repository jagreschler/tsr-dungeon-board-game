import { describe, expect, it } from "vitest";
import { searchSecretDoor } from "../../src/commands/secret-door-search.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { FairDie } from "../../src/models/die.ts";
import { SecretDoorDiscoveries } from "../../src/models/secret-door-discoveries.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  FixedDie,
  hallAndNook,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

function roll(characterClass: CharacterClass, face: number) {
  const board = hallAndNook();
  const gameContext = buildGameContextForTest(new FairDie(), { board });
  const found = gameContext.secretDoorsFound;
  const doors = SecretDoorDiscoveries.open(characterClass, found);
  return searchSecretDoor({
    gameContext,
    characterClass,
    die: new FixedDie(face),
    doors,
    pieceIdentifier: characterClass,
    spaceIdentifier: "hall",
    door: SECRET_DOOR,
  });
}

describe("secret door search", () => {
  it("lets an elf find a secret door on a 4 and a hero miss", () => {
    const elfResult = roll("elf", 4);
    const heroResult = roll("hero", 4);
    const wizardResult = roll("wizard", 4);
    const superheroResult = roll("superhero", 2);

    expect(elfResult?.found).toBe(true);
    expect(heroResult?.found).toBe(false);
    expect(wizardResult?.found).toBe(false);
    expect(superheroResult?.found).toBe(true);
  });
});
