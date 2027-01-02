import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const trollCombatValues: MonsterCombatValues = {
  name: "Troll",
  lightning: IMMUNE,
  fireball: 7,
  wizard: 8,
  superhero: 8,
  hero: 10,
  elf: 9,
};
