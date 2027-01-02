import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const gargoyleCombatValues: MonsterCombatValues = {
  name: "Gargoyle",
  lightning: 4,
  fireball: IMMUNE,
  wizard: 6,
  superhero: 5,
  hero: 6,
  elf: 7,
};
