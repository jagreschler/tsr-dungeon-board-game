import type { CharacterClass } from "../models/character-class.ts";

export const winningGold: Record<CharacterClass, number> = {
  elf: 10000,
  hero: 10000,
  superhero: 20000,
  wizard: 30000,
};
