import { monsterSlug } from "../queries/monster-card-assets-query.ts";
import { blackPuddingCombatValues } from "./monster-combat-values/black-pudding.ts";
import { blueDragonCombatValues } from "./monster-combat-values/blue-dragon.ts";
import { evilHeroCombatValues } from "./monster-combat-values/evil-hero.ts";
import { evilSuperheroCombatValues } from "./monster-combat-values/evil-superhero.ts";
import { evilWizardCombatValues } from "./monster-combat-values/evil-wizard.ts";
import { gargoyleCombatValues } from "./monster-combat-values/gargoyle.ts";
import { ghoulsCombatValues } from "./monster-combat-values/ghouls.ts";
import { giantCombatValues } from "./monster-combat-values/giant.ts";
import { giantLizardCombatValues } from "./monster-combat-values/giant-lizard.ts";
import { giantRatsCombatValues } from "./monster-combat-values/giant-rats.ts";
import { giantSnakeCombatValues } from "./monster-combat-values/giant-snake.ts";
import { giantSpiderCombatValues } from "./monster-combat-values/giant-spider.ts";
import { goblinsCombatValues } from "./monster-combat-values/goblins.ts";
import { greenSlimeCombatValues } from "./monster-combat-values/green-slime.ts";
import { hobgoblinsCombatValues } from "./monster-combat-values/hobgoblins.ts";
import { mummyCombatValues } from "./monster-combat-values/mummy.ts";
import { ogreCombatValues } from "./monster-combat-values/ogre.ts";
import { purpleWormCombatValues } from "./monster-combat-values/purple-worm.ts";
import { redDragonCombatValues } from "./monster-combat-values/red-dragon.ts";
import { skeletonCombatValues } from "./monster-combat-values/skeleton.ts";
import { trollCombatValues } from "./monster-combat-values/troll.ts";
import { vampireCombatValues } from "./monster-combat-values/vampire.ts";
import { werewolfCombatValues } from "./monster-combat-values/werewolf.ts";
import { witchCombatValues } from "./monster-combat-values/witch.ts";

export type MonsterCombatValues = {
  name: string;
  lightning: number;
  fireball: number;
  wizard: number;
  superhero: number;
  hero: number;
  elf: number;
};

export const IMMUNE = 13;

const combatValuesBySlug: Record<string, MonsterCombatValues> = {
  goblins: goblinsCombatValues,
  hobgoblins: hobgoblinsCombatValues,
  "giant-lizard": giantLizardCombatValues,
  "giant-rats": giantRatsCombatValues,
  skeleton: skeletonCombatValues,
  "evil-hero": evilHeroCombatValues,
  ghouls: ghoulsCombatValues,
  "giant-spider": giantSpiderCombatValues,
  "evil-superhero": evilSuperheroCombatValues,
  gargoyle: gargoyleCombatValues,
  "giant-snake": giantSnakeCombatValues,
  mummy: mummyCombatValues,
  ogre: ogreCombatValues,
  werewolf: werewolfCombatValues,
  giant: giantCombatValues,
  "green-slime": greenSlimeCombatValues,
  troll: trollCombatValues,
  "black-pudding": blackPuddingCombatValues,
  "purple-worm": purpleWormCombatValues,
  vampire: vampireCombatValues,
  witch: witchCombatValues,
  "blue-dragon": blueDragonCombatValues,
  "evil-wizard": evilWizardCombatValues,
  "red-dragon": redDragonCombatValues,
};

export function monsterCombatValues(
  monsterName: string,
): MonsterCombatValues | undefined {
  return combatValuesBySlug[monsterSlug(monsterName)];
}
