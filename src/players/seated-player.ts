import type { HeroTreasure } from "../cards/hero-treasure.ts";
import type { CharacterClass } from "../secret-doors/character-class.ts";

export type SeatedPlayer = {
  identifier: string;
  characterClass: CharacterClass;
  treasure: HeroTreasure;
};
