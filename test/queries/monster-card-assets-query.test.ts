import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LEVEL_1_MONSTER_NAMES } from "../../src/catalogs/level-1-monster-deck.ts";
import { MONSTER_CARD_NAMES } from "../../src/catalogs/monster-card-names.ts";
import {
  MonsterCardAssetsQuery,
  monsterSlug,
} from "../../src/queries/monster-card-assets-query.ts";

describe("MonsterCardAssetsQuery", () => {
  it("gives the same monster the same art on any level", () => {
    const query = new MonsterCardAssetsQuery();
    const goblins = query.call("Goblins");
    const imageHref = goblins.imageHref;
    const clipHref = goblins.clipHref;

    expect(imageHref === undefined).toBe(false);
    expect(clipHref === undefined).toBe(false);
    if (imageHref === undefined) {
      return;
    }
    if (clipHref === undefined) {
      return;
    }
    expect(imageHref).toContain("cards/goblins.jpg");
    expect(clipHref).toContain("cards/goblins.mp4");
    expect(imageHref.includes("L1-")).toBe(false);
    expect(imageHref.includes("L6-")).toBe(false);
  });

  it("gives every Level 1 monster a card image in public/cards", () => {
    const query = new MonsterCardAssetsQuery();
    for (const name of new Set(LEVEL_1_MONSTER_NAMES)) {
      const assets = query.call(name);
      const href = assets.imageHref;
      const fileName = `${monsterSlug(name)}.jpg`;

      expect(href === undefined).toBe(false);
      if (href === undefined) {
        return;
      }
      expect(href.endsWith(`cards/${fileName}`)).toBe(true);
      expect(existsSync(resolve("public/cards", fileName))).toBe(true);
    }
  });

  it("slugs a shouted or spaced name onto that same picture", () => {
    const query = new MonsterCardAssetsQuery();
    const goblins = query.call("GOBLINS");
    const lizard = query.call("Giant Lizard");
    const goblinsImage = goblins.imageHref;
    const goblinsClip = goblins.clipHref;
    const lizardImage = lizard.imageHref;
    const lizardClip = lizard.clipHref;

    expect(goblinsImage === undefined).toBe(false);
    expect(goblinsClip === undefined).toBe(false);
    expect(lizardImage === undefined).toBe(false);
    expect(lizardClip === undefined).toBe(false);
    if (goblinsImage === undefined) {
      return;
    }
    if (goblinsClip === undefined) {
      return;
    }
    if (lizardImage === undefined) {
      return;
    }
    if (lizardClip === undefined) {
      return;
    }
    expect(goblinsImage).toContain("cards/goblins.jpg");
    expect(goblinsClip).toContain("cards/goblins.mp4");
    expect(lizardImage).toContain("cards/giant-lizard.jpg");
    expect(lizardClip).toContain("cards/giant-lizard.mp4");
  });

  it("gives every 1981 monster card an encounter clip", () => {
    const query = new MonsterCardAssetsQuery();
    expect(MONSTER_CARD_NAMES.length > 0).toBe(true);
    for (const name of MONSTER_CARD_NAMES) {
      const fileName = `${monsterSlug(name)}.mp4`;
      const assets = query.call(name);
      const clipHref = assets.clipHref;

      expect(clipHref === undefined).toBe(false);
      if (clipHref === undefined) {
        return;
      }
      expect(clipHref.endsWith(`cards/${fileName}`), name).toBe(true);
      expect(existsSync(resolve("public/cards", fileName)), name).toBe(true);
    }
  });

  it("keeps every stats box inside the card", () => {
    const query = new MonsterCardAssetsQuery();
    const names = [...new Set(LEVEL_1_MONSTER_NAMES), "Owlbear"];

    expect(names.length > 0).toBe(true);
    for (const name of names) {
      const assets = query.call(name);
      const box = assets.statsBox;
      const bottom = box.topPercent + box.heightPercent;

      expect(box.topPercent >= 0, name).toBe(true);
      expect(box.heightPercent > 0, name).toBe(true);
      expect(bottom <= 100, name).toBe(true);
    }
  });

  it("omits art and clip when the monster is unknown", () => {
    const query = new MonsterCardAssetsQuery();
    const assets = query.call("Owlbear");

    expect(assets.imageHref).toBe(undefined);
    expect(assets.clipHref).toBe(undefined);
  });
});
