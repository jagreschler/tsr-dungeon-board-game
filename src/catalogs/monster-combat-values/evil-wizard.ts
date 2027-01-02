import { IMMUNE } from "../immune.ts";
import type { MonsterCombatValues } from "../monster-combat-values.ts";

export const evilWizardCombatValues: MonsterCombatValues = {
  name: "Evil Wizard",
  lightning: 11,
  fireball: 11,
  wizard: 7,
  superhero: 11,
  hero: 12,
  elf: IMMUNE,
};
