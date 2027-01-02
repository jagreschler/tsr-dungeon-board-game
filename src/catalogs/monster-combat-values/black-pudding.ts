import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const blackPuddingCombatValues: MonsterCombatValues = {
  name: "Black Pudding",
  lightning: IMMUNE,
  fireball: 5,
  wizard: 12,
  superhero: 12,
  hero: 12,
  elf: IMMUNE,
};
