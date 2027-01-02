import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const mummyCombatValues: MonsterCombatValues = {
  name: "Mummy",
  lightning: IMMUNE,
  fireball: 3,
  wizard: 8,
  superhero: 8,
  hero: 10,
  elf: 11,
};
