import type { CharacterClass } from "../models/character-class.ts";

export function characterFindsSecretDoor(
  characterClass: CharacterClass,
  roll: number,
): boolean {
  if (roll < 1 || roll > 6) {
    return false;
  }

  if (characterClass === "elf") {
    return roll <= 4;
  }

  return roll <= 2;
}
