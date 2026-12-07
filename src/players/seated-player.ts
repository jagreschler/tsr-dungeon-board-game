import type { HeroTreasure } from "../models/hero-treasure.ts";
import type { CharacterClass } from "../models/character-class.ts";

export type SeatedPlayer = {
  identifier: string;
  characterClass: CharacterClass;
  treasure: HeroTreasure;
};
