import { afterEach, describe, expect, it } from "vitest";
import { monsterCombatValues } from "../../src/catalogs/monster-combat-values.ts";
import { appendMonsterCardOverlay } from "../../src/rendering/append-monster-card-overlay.ts";
import { MonsterCardAssetsQuery } from "../../src/queries/monster-card-assets-query.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function showCard(monsterName: string): HTMLElement {
  const query = new MonsterCardAssetsQuery();
  const assets = query.call(monsterName);
  const values = monsterCombatValues(monsterName);
  if (values === undefined) {
    throw new Error(`missing combat values for ${monsterName}`);
  }

  return appendMonsterCardOverlay(
    document.body,
    { ...assets, clipHref: undefined },
    values,
    monsterName,
  );
}

function statsCaption(monsterName: string): HTMLElement {
  const caption = showCard(monsterName).querySelector(
    "[data-monster-card-stats]",
  );
  if (caption instanceof HTMLElement === false) {
    throw new Error("missing stats caption");
  }

  return caption;
}

describe("appendMonsterCardOverlay stats caption", () => {
  it("uses dark ink, the shared serif, and the parchment stats-box", () => {
    const caption = statsCaption("Hobgoblins");

    expect(caption.classList.contains("card-stats-ink")).toBe(true);
    expect(caption.classList.contains("card-stats")).toBe(true);
    expect(caption.getAttribute("data-stats-box")).toBe("true");
    expect(caption.querySelector(".card-stats-name") === null).toBe(
      false,
    );
    expect(caption.querySelector(".monster-card-stats-columns") === null).toBe(
      false,
    );
  });

  it("uses parchment caption ink for Goblins and dark ink for the other cards", () => {
    const goblins = statsCaption("Goblins");

    expect(goblins.classList.contains("monster-card-stats-parchment")).toBe(
      true,
    );
    expect(goblins.classList.contains("card-stats-ink")).toBe(false);

    for (const name of ["Hobgoblins", "Giant Lizard", "Giant Rats"]) {
      const caption = statsCaption(name);

      expect(caption.classList.contains("card-stats-ink"), name).toBe(
        true,
      );
      expect(
        caption.classList.contains("monster-card-stats-parchment"),
        name,
      ).toBe(false);
    }
  });

  it("reads the six numbers in three columns of two", () => {
    const lists = [
      ...statsCaption("Goblins").querySelectorAll(
        ".monster-card-stats-columns ul",
      ),
    ];
    const lines = lists.map((list) => {
      return [...list.querySelectorAll("li")].map((item) => item.textContent);
    });

    expect(lines).toEqual([
      ["Lightning 6", "Fireball 2"],
      ["Wizard 5", "Superhero 2"],
      ["Hero 4", "Elf 3"],
    ]);
  });

  it("keeps the stats caption inside the card", () => {
    for (const name of ["Goblins", "Hobgoblins", "Giant Lizard", "Giant Rats"]) {
      const caption = statsCaption(name);
      const percents = captionPercents(caption);
      const bottom = percents.top + percents.height;

      expect(percents.top >= 0, name).toBe(true);
      expect(percents.height > 0, name).toBe(true);
      expect(bottom <= 100, name).toBe(true);
    }
  });
});

function captionPercents(caption: HTMLElement): { top: number; height: number } {
  const topText = caption.style.top;
  const heightText = caption.style.height;

  expect(topText.endsWith("%")).toBe(true);
  expect(heightText.endsWith("%")).toBe(true);

  const top = Number(topText.slice(0, -1));
  const height = Number(heightText.slice(0, -1));
  return { top, height };
}
