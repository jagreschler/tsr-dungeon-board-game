import type { Level } from "../models/level.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { copies, pile } from "./treasure-card-pile.ts";

const LEVEL_1 = pile([
  copies("Magic Sword", 500, 1),
  copies("Sack of Gold", 250, 2),
  copies("Sack of Gold", 500, 2),
  copies("Sack of Gold", 750, 2),
  copies("Sack of Gold", 1000, 1),
  copies("Secret Door Card", 0, 1),
]);

const LEVEL_2 = pile([
  copies("Magic Sword", 1000, 1),
  copies("Sack of Gold", 500, 1),
  copies("Sack of Gold", 750, 1),
  copies("Sack of Gold", 1000, 2),
  copies("Secret Door Card", 0, 1),
  copies("Silver Cup", 1000, 2),
  copies("Silver Ring", 2000, 1),
]);

const LEVEL_3 = pile([
  copies("ESP Medallion", 500, 1),
  copies("Gold Cup", 2500, 3),
  copies("Gold Ring", 3000, 2),
  copies("Sack of Gold", 750, 1),
  copies("Sack of Gold", 1000, 2),
  copies("Secret Door Card", 0, 1),
  copies("Silver Cup", 1000, 3),
  copies("Silver Ring", 2000, 3),
]);

const LEVEL_4 = pile([
  copies("Magic Sword", 1000, 2),
  copies("Crystal Ball", 1000, 1),
  copies("Gold Cup", 2500, 2),
  copies("Gold Ring", 3000, 2),
  copies("Huge Emerald", 5000, 1),
  copies("Huge Sapphire", 6000, 1),
  copies("Jade Idol", 5000, 2),
  copies("Sack of Gold", 1000, 1),
  copies("Secret Door Card", 0, 1),
  copies("Silver Coffer", 4000, 2),
  copies("Silver Cup", 1000, 1),
  copies("Silver Ring", 2000, 2),
]);

const LEVEL_5 = pile([
  copies("ESP Medallion", 1500, 1),
  copies("Gold Cup", 2500, 2),
  copies("Gold Ring", 3000, 2),
  copies("Huge Emerald", 5000, 2),
  copies("Huge Ruby", 8000, 1),
  copies("Huge Sapphire", 6000, 2),
  copies("Jade Idol", 5000, 2),
  copies("Silver Coffer", 4000, 2),
  copies("Silver Necklace", 7000, 1),
  copies("Silver Ring", 2000, 1),
]);

const LEVEL_6 = pile([
  copies("Magic Sword", 2000, 1),
  copies("Crystal Ball", 2000, 1),
  copies("Gold Necklace", 9000, 1),
  copies("Huge Diamond", 10000, 1),
  copies("Huge Emerald", 5000, 2),
  copies("Huge Ruby", 8000, 1),
  copies("Huge Sapphire", 6000, 1),
  copies("Jade Idol", 5000, 2),
  copies("Silver Coffer", 4000, 1),
  copies("Silver Necklace", 7000, 1),
]);

export function treasureCards(level: Level): readonly TreasureCard[] {
  if (level === 1) {
    return LEVEL_1;
  }
  if (level === 2) {
    return LEVEL_2;
  }
  if (level === 3) {
    return LEVEL_3;
  }
  if (level === 4) {
    return LEVEL_4;
  }
  if (level === 5) {
    return LEVEL_5;
  }
  return LEVEL_6;
}
