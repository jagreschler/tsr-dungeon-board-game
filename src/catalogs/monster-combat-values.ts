import { monsterSlug } from "../queries/monster-card-assets-query.ts";

export type MonsterCombatValues = {
  name: string;
  lightning: number;
  fireball: number;
  wizard: number;
  superhero: number;
  hero: number;
  elf: number;
};

const goblinsCombatValues: MonsterCombatValues = {
  name: "Goblins",
  lightning: 6,
  fireball: 2,
  wizard: 5,
  superhero: 2,
  hero: 4,
  elf: 3,
};

// 1981 TSR numbers from the Magister Rex card list:
// https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/
const hobgoblinsCombatValues: MonsterCombatValues = {
  name: "Hobgoblins",
  lightning: 3,
  fireball: 3,
  wizard: 6,
  superhero: 3,
  hero: 5,
  elf: 4,
};

// 1981 TSR numbers from the Magister Rex card list:
// https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/
const giantLizardCombatValues: MonsterCombatValues = {
  name: "Giant Lizard",
  lightning: 2,
  fireball: 2,
  wizard: 5,
  superhero: 2,
  hero: 4,
  elf: 5,
};

// 1981 TSR numbers from the Magister Rex card list:
// https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/
const giantRatsCombatValues: MonsterCombatValues = {
  name: "Giant Rats",
  lightning: 7,
  fireball: 2,
  wizard: 6,
  superhero: 3,
  hero: 4,
  elf: 5,
};

const skeletonCombatValues: MonsterCombatValues = {
  name: "Skeleton",
  lightning: 2,
  fireball: 2,
  wizard: 6,
  superhero: 3,
  hero: 4,
  elf: 5,
};

const evilHeroCombatValues: MonsterCombatValues = {
  name: "Evil Hero",
  lightning: 4,
  fireball: 5,
  wizard: 6,
  superhero: 5,
  hero: 7,
  elf: 8,
};

const ghoulsCombatValues: MonsterCombatValues = {
  name: "Ghouls",
  lightning: 3,
  fireball: 3,
  wizard: 6,
  superhero: 4,
  hero: 6,
  elf: 5,
};

const giantSpiderCombatValues: MonsterCombatValues = {
  name: "Giant Spider",
  lightning: 4,
  fireball: 3,
  wizard: 5,
  superhero: 4,
  hero: 6,
  elf: 6,
};

const combatValuesBySlug: Record<string, MonsterCombatValues> = {
  goblins: goblinsCombatValues,
  hobgoblins: hobgoblinsCombatValues,
  "giant-lizard": giantLizardCombatValues,
  "giant-rats": giantRatsCombatValues,
  skeleton: skeletonCombatValues,
  "evil-hero": evilHeroCombatValues,
  ghouls: ghoulsCombatValues,
  "giant-spider": giantSpiderCombatValues,
};

export function monsterCombatValues(
  monsterName: string,
): MonsterCombatValues | undefined {
  return combatValuesBySlug[monsterSlug(monsterName)];
}
