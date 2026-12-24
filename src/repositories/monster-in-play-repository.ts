import type { MonsterInPlay } from "../models/monster-in-play.ts";

export const MONSTER_IN_PLAY_STORAGE_KEY = "dungeon.monster-in-play";

export type MonsterInPlayStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredMonsterInPlay = {
  monster: MonsterInPlay | null;
};

export function readMonsterInPlayFromStore(
  store: MonsterInPlayStore,
): MonsterInPlay | undefined {
  const raw = store.getItem(MONSTER_IN_PLAY_STORAGE_KEY);
  if (raw === null || raw === "") {
    return undefined;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }

  return validateStoredMonsterInPlay(parsed);
}

export function writeMonsterInPlayToStore(
  store: MonsterInPlayStore,
  monsterInPlay: MonsterInPlay | undefined,
): void {
  const monster = monsterInPlay === undefined ? null : monsterInPlay;
  const storedMonsterInPlay: StoredMonsterInPlay = { monster };
  store.setItem(
    MONSTER_IN_PLAY_STORAGE_KEY,
    JSON.stringify(storedMonsterInPlay),
  );
}

function validateStoredMonsterInPlay(
  parsed: unknown,
): MonsterInPlay | undefined {
  if (typeof parsed !== "object" || parsed === null) {
    return undefined;
  }

  const record = parsed as { monster?: unknown };
  return validateMonsterInPlay(record.monster);
}

function validateMonsterInPlay(value: unknown): MonsterInPlay | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as {
    monsterName?: unknown;
    spaceIdentifier?: unknown;
    mustFight?: unknown;
  };
  if (typeof record.monsterName !== "string" || record.monsterName === "") {
    return undefined;
  }
  if (
    typeof record.spaceIdentifier !== "string" ||
    record.spaceIdentifier === ""
  ) {
    return undefined;
  }
  if (typeof record.mustFight !== "boolean") {
    return undefined;
  }

  const monsterInPlay: MonsterInPlay = {
    monsterName: record.monsterName,
    spaceIdentifier: record.spaceIdentifier,
    mustFight: record.mustFight,
  };
  return monsterInPlay;
}
