import type { CharacterClass } from "./character-class.ts";
import type { HeroTreasure } from "./hero-treasure.ts";

export type SeatedPlayer = {
  identifier: string;
  characterClass: CharacterClass;
  treasure: HeroTreasure;
  turnsToSkip: number;
  cagedInSpaceIdentifier: string | undefined;
};
