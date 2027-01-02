import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const greenSlimeCombatValues: MonsterCombatValues = {
  name: "Green Slime",
  lightning: 6,
  fireball: IMMUNE,
  wizard: 11,
  superhero: 10,
  hero: 11,
  elf: 12,
};
