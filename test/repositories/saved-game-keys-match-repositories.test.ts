import { describe, expect, it } from "vitest";
import { SAVED_GAME_STORAGE_KEYS } from "../../src/repositories/saved-game-repository.ts";

function storageKeysFromRepositories(): string[] {
  const modules = import.meta.glob("../../src/repositories/*.ts", {
    eager: true,
  });
  const keys: string[] = [];
  for (const loaded of Object.values(modules)) {
    if (typeof loaded !== "object" || loaded === null) {
      continue;
    }
    const exports = loaded as Record<string, unknown>;
    for (const [name, value] of Object.entries(exports)) {
      if (name.endsWith("_STORAGE_KEY") === false) {
        continue;
      }
      if (typeof value !== "string") {
        continue;
      }
      keys.push(value);
    }
  }
  keys.sort();
  return keys;
}

describe("saved game keys", () => {
  it("lists every storage key exported by the repositories", () => {
    const listed = Array.from(SAVED_GAME_STORAGE_KEYS);
    listed.sort();
    expect(listed).toEqual(storageKeysFromRepositories());
  });
});
