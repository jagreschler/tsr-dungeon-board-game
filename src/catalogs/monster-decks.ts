import type { Level } from "../models/level.ts";
import type { Deck } from "../models/deck.ts";

export type MonsterDecks = Record<Level, Deck<string>>;

export const LEVEL_1_MONSTER_NAMES = [
  "Giant Lizard",
  "Giant Rats",
  "Giant Rats",
  "Goblins",
  "Goblins",
  "Hobgoblins",
  "Skeleton",
] as const;

export const LEVEL_2_MONSTER_NAMES = [
  "Evil Hero",
  "Ghouls",
  "Ghouls",
  "Giant Lizard",
  "Giant Spider",
  "Giant Spider",
  "Hobgoblins",
  "Cage Trap",
] as const;

export const LEVEL_3_MONSTER_NAMES = [
  "Evil Superhero",
  "Evil Superhero",
  "Gargoyle",
  "Giant Snake",
  "Giant Spider",
  "Mummy",
  "Ogre",
  "Ogre",
  "Werewolf",
  "Werewolf",
] as const;

export const LEVEL_4_MONSTER_NAMES = [
  "Evil Superhero",
  "Evil Superhero",
  "Giant",
  "Giant Snake",
  "Green Slime",
  "Green Slime",
  "Mummy",
  "Mummy",
  "Troll",
  "Troll",
  "Werewolf",
  "Cage Trap",
] as const;

export const LEVEL_5_MONSTER_NAMES = [
  "Black Pudding",
  "Black Pudding",
  "Giant",
  "Giant",
  "Green Slime",
  "Green Slime",
  "Purple Worm",
  "Purple Worm",
  "Troll",
  "Troll",
  "Vampire",
  "Witch",
  "Witch",
] as const;

export const LEVEL_6_MONSTER_NAMES = [
  "Black Pudding",
  "Blue Dragon",
  "Blue Dragon",
  "Evil Wizard",
  "Evil Wizard",
  "Purple Worm",
  "Red Dragon",
  "Vampire",
  "Vampire",
] as const;
