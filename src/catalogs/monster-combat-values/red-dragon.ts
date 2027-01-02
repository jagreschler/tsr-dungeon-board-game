import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const redDragonCombatValues: MonsterCombatValues = {
  name: "Red Dragon",
  lightning: 8,
  fireball: IMMUNE,
  wizard: 12,
  superhero: 11,
  hero: IMMUNE,
  elf: IMMUNE,
};
