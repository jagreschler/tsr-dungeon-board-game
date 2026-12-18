import { LEVEL_1_MONSTER_NAMES } from "../../src/catalogs/level-1-monster-deck.ts";
import { monsterCombatValues } from "../../src/catalogs/monster-combat-values.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import type { Die } from "../../src/models/die.ts";

export class ScriptedDie implements Die {
  private index = 0;

  constructor(private readonly faces: readonly number[]) {}

  roll(): number {
    const face = this.faces[this.index];
    this.index += 1;
    if (face === undefined) {
      throw new Error("scripted die has no face left");
    }
    return face;
  }
}

export function meetingFaces(numberToBeat: number): readonly [number, number] {
  const firstFace = Math.min(6, Math.max(1, numberToBeat - 1));
  const secondFace = numberToBeat - firstFace;
  if (secondFace < 1 || secondFace > 6) {
    throw new Error("cannot meet this number with 2d6");
  }
  return [firstFace, secondFace];
}

export function missingFaces(numberToBeat: number): readonly [number, number] {
  const target = numberToBeat - 1;
  const firstFace = Math.min(6, Math.max(1, target - 1));
  const secondFace = target - firstFace;
  if (target < 2 || firstFace > 6 || secondFace < 1 || secondFace > 6) {
    throw new Error("cannot miss this number with 2d6");
  }
  return [firstFace, secondFace];
}

export function attackFaces(total: number): readonly [number, number] {
  const firstFace = Math.min(6, Math.max(1, total - 1));
  const secondFace = total - firstFace;
  if (total < 2 || firstFace > 6 || secondFace < 1 || secondFace > 6) {
    throw new Error("cannot roll this total on 2d6");
  }
  return [firstFace, secondFace];
}

export function numberForClass(
  monsterName: string,
  characterClass: CharacterClass,
): number {
  const values = monsterCombatValues(monsterName);
  if (values === undefined) {
    throw new Error(`missing combat values for ${monsterName}`);
  }
  if (characterClass === "elf") {
    return values.elf;
  }
  if (characterClass === "superhero") {
    return values.superhero;
  }
  if (characterClass === "wizard") {
    return values.wizard;
  }
  return values.hero;
}

export function twoMonsterNames(characterClass: CharacterClass): {
  fought: string;
  next: string;
} {
  let fought: string | undefined;
  for (const name of LEVEL_1_MONSTER_NAMES) {
    const values = monsterCombatValues(name);
    if (values === undefined) {
      continue;
    }
    if (numberForClass(name, characterClass) <= 2) {
      continue;
    }
    fought = name;
    break;
  }
  if (fought === undefined) {
    throw new Error("no Level 1 monster can be missed on 2d6");
  }

  for (const name of LEVEL_1_MONSTER_NAMES) {
    if (name === fought) {
      continue;
    }
    if (name.includes(fought) || fought.includes(name)) {
      continue;
    }
    if (monsterCombatValues(name) === undefined) {
      continue;
    }
    return { fought, next: name };
  }
  throw new Error("need two distinct monster names");
}
