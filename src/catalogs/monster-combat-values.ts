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

export const IMMUNE = 13;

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

const evilSuperheroCombatValues: MonsterCombatValues = {
  name: "Evil Superhero",
  lightning: 7,
  fireball: 7,
  wizard: 8,
  superhero: 7,
  hero: 9,
  elf: 10,
};

const gargoyleCombatValues: MonsterCombatValues = {
  name: "Gargoyle",
  lightning: 4,
  fireball: IMMUNE,
  wizard: 6,
  superhero: 5,
  hero: 6,
  elf: 7,
};

const giantSnakeCombatValues: MonsterCombatValues = {
  name: "Giant Snake",
  lightning: 5,
  fireball: 6,
  wizard: 9,
  superhero: 6,
  hero: 8,
  elf: 10,
};

const mummyCombatValues: MonsterCombatValues = {
  name: "Mummy",
  lightning: IMMUNE,
  fireball: 3,
  wizard: 8,
  superhero: 8,
  hero: 10,
  elf: 11,
};

const ogreCombatValues: MonsterCombatValues = {
  name: "Ogre",
  lightning: 5,
  fireball: 4,
  wizard: 8,
  superhero: 6,
  hero: 9,
  elf: 8,
};

const werewolfCombatValues: MonsterCombatValues = {
  name: "Werewolf",
  lightning: 9,
  fireball: 8,
  wizard: 7,
  superhero: 7,
  hero: 9,
  elf: 9,
};

const giantCombatValues: MonsterCombatValues = {
  name: "Giant",
  lightning: 9,
  fireball: 6,
  wizard: 10,
  superhero: 9,
  hero: 11,
  elf: 10,
};

const greenSlimeCombatValues: MonsterCombatValues = {
  name: "Green Slime",
  lightning: 6,
  fireball: IMMUNE,
  wizard: 11,
  superhero: 10,
  hero: 11,
  elf: 12,
};

const trollCombatValues: MonsterCombatValues = {
  name: "Troll",
  lightning: IMMUNE,
  fireball: 7,
  wizard: 8,
  superhero: 8,
  hero: 10,
  elf: 9,
};

const blackPuddingCombatValues: MonsterCombatValues = {
  name: "Black Pudding",
  lightning: IMMUNE,
  fireball: 5,
  wizard: 12,
  superhero: 12,
  hero: 12,
  elf: IMMUNE,
};

const purpleWormCombatValues: MonsterCombatValues = {
  name: "Purple Worm",
  lightning: 6,
  fireball: 8,
  wizard: 12,
  superhero: 10,
  hero: 11,
  elf: 12,
};

const vampireCombatValues: MonsterCombatValues = {
  name: "Vampire",
  lightning: 10,
  fireball: 10,
  wizard: 9,
  superhero: 8,
  hero: 10,
  elf: 12,
};

const witchCombatValues: MonsterCombatValues = {
  name: "Witch",
  lightning: 10,
  fireball: 10,
  wizard: 5,
  superhero: 9,
  hero: 11,
  elf: 11,
};

const blueDragonCombatValues: MonsterCombatValues = {
  name: "Blue Dragon",
  lightning: IMMUNE,
  fireball: 7,
  wizard: 12,
  superhero: 10,
  hero: 12,
  elf: IMMUNE,
};

const evilWizardCombatValues: MonsterCombatValues = {
  name: "Evil Wizard",
  lightning: 11,
  fireball: 11,
  wizard: 7,
  superhero: 11,
  hero: 12,
  elf: IMMUNE,
};

const redDragonCombatValues: MonsterCombatValues = {
  name: "Red Dragon",
  lightning: 8,
  fireball: IMMUNE,
  wizard: 12,
  superhero: 11,
  hero: IMMUNE,
  elf: IMMUNE,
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
