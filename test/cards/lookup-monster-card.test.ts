import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LEVEL_1_MONSTER_NAMES } from "../../src/catalogs/level-1-monster-deck.ts";
import { MONSTER_CARD_NAMES } from "../../src/catalogs/monster-card-names.ts";
import { lookupMonsterCard, monsterSlug } from "../../src/cards/lookup-monster-card.ts";

describe("lookupMonsterCard", () => {
  it("gives the same monster the same art on any level", () => {
    const goblins = lookupMonsterCard("Goblins");

    expect(goblins.imageHref ?? "").toContain("cards/goblins.jpg");
    expect(goblins.clipHref ?? "").toContain("cards/goblins.mp4");
    expect((goblins.imageHref ?? "").includes("L1-")).toBe(false);
    expect((goblins.imageHref ?? "").includes("L6-")).toBe(false);
  });

  it("gives every Level 1 monster a card image in public/cards", () => {
    for (const name of new Set(LEVEL_1_MONSTER_NAMES)) {
      const href = lookupMonsterCard(name).imageHref ?? "";
      const fileName = `${monsterSlug(name)}.jpg`;

      expect(href.endsWith(`cards/${fileName}`)).toBe(true);
      expect(existsSync(resolve("public/cards", fileName))).toBe(true);
    }
  });

  it("slugs a shouted or spaced name onto that same picture", () => {
    const goblins = lookupMonsterCard("GOBLINS");
    const lizard = lookupMonsterCard("Giant Lizard");

    expect(goblins.imageHref ?? "").toContain("cards/goblins.jpg");
    expect(goblins.clipHref ?? "").toContain("cards/goblins.mp4");
    expect(lizard.imageHref ?? "").toContain("cards/giant-lizard.jpg");
    expect(lizard.clipHref ?? "").toContain("cards/giant-lizard.mp4");
  });

  it("gives every 1981 monster card an encounter clip", () => {
    expect(MONSTER_CARD_NAMES.length > 0).toBe(true);
    for (const name of MONSTER_CARD_NAMES) {
      const fileName = `${monsterSlug(name)}.mp4`;
      const clipHref = lookupMonsterCard(name).clipHref ?? "";

      expect(clipHref.endsWith(`cards/${fileName}`), name).toBe(true);
      expect(existsSync(resolve("public/cards", fileName)), name).toBe(true);
    }
  });

  it("keeps every stats box inside the card", () => {
    const names = [...new Set(LEVEL_1_MONSTER_NAMES), "Owlbear"];

    expect(names.length > 0).toBe(true);
    for (const name of names) {
      const box = lookupMonsterCard(name).statsBox;
      const bottom = box.topPercent + box.heightPercent;

      expect(box.topPercent >= 0, name).toBe(true);
      expect(box.heightPercent > 0, name).toBe(true);
      expect(bottom <= 100, name).toBe(true);
    }
  });

  it("omits art and clip when the monster is unknown", () => {
    const assets = lookupMonsterCard("Owlbear");

    expect(assets.imageHref).toBe(undefined);
    expect(assets.clipHref).toBe(undefined);
  });
});
