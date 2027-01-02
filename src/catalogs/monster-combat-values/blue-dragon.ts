import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const blueDragonCombatValues: MonsterCombatValues = {
  name: "Blue Dragon",
  lightning: IMMUNE,
  fireball: 7,
  wizard: 12,
  superhero: 10,
  hero: 12,
  elf: IMMUNE,
};
