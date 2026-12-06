import { afterEach, describe, expect, it } from "vitest";
import { monsterAttackLabel } from "../combat/monster-attack-words.ts";
import { MONSTER_ATTACK_SERIOUS_WOUND } from "../combat/monster-attack-result.ts";
import type { MonsterAttackDetail } from "../events/monster-attack-detail.ts";
import { lookupMonsterCard } from "./lookup-monster-card.ts";
import { monsterCombatValues } from "./monster-combat-values.ts";
import { EVENT_CARD_REVEALED } from "../events/card-revealed.ts";
import { MonsterCardOverlay } from "./monster-card-overlay.ts";

const revealedEvents: string[] = [];

afterEach(() => {
  document.body.replaceChildren();
  revealedEvents.length = 0;
});

function goblinsOverlay(): MonsterCardOverlay {
  const overlay = new MonsterCardOverlay(document.body);
  overlay.addEventListener(EVENT_CARD_REVEALED, () => {
    revealedEvents.push(EVENT_CARD_REVEALED);
  });
  return overlay;
}

describe("MonsterCardOverlay", () => {
  it("plays a muted clip first with a Skip button", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    goblinsOverlay().show(assets, values);

    const overlay = document.querySelector("[data-monster-card-overlay]");
    const video = overlay?.querySelector("video");
    const skip = overlay?.querySelector("[data-skip-clip]");
    const cardStep = overlay?.querySelector("[data-card-step]");

    expect(overlay === null).toBe(false);
    expect(video?.muted).toBe(true);
    expect(video?.getAttribute("src") ?? "").toContain("cards/goblins.mp4");
    expect(skip?.textContent).toBe("Skip");
    expect(cardStep?.hasAttribute("hidden")).toBe(true);
    expect(revealedEvents).toEqual([]);
  });

  it("shows the goblins card after Skip, with name and 1981 numbers", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    goblinsOverlay().show(assets, values);

    document.querySelector("[data-skip-clip]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    const overlay = document.querySelector("[data-monster-card-overlay]");
    const clipStep = overlay?.querySelector("[data-clip-step]");
    const card = overlay?.querySelector("[data-monster-card]");
    const text = overlay?.textContent ?? "";

    expect(clipStep?.hasAttribute("hidden")).toBe(true);
    expect(card?.getAttribute("data-card-style")).toBe("red");
    expect(card?.querySelector("img")?.getAttribute("src") ?? "").toContain(
      "cards/goblins.jpg",
    );
    expect(text.includes("Goblins")).toBe(true);
    expect(text.includes("Lightning 6")).toBe(true);
    expect(text.includes("Fireball 2")).toBe(true);
    expect(text.includes("Wizard 5")).toBe(true);
    expect(text.includes("Superhero 2")).toBe(true);
    expect(text.includes("Hero 4")).toBe(true);
    expect(text.includes("Elf 3")).toBe(true);
    expect(overlay?.querySelector("[data-roll-attack]")?.textContent).toBe(
      "Roll",
    );
    expect(overlay?.querySelector("[data-close-card]") === null).toBe(true);
    expect(revealedEvents).toEqual([EVENT_CARD_REVEALED]);
  });

  it("falls back to the card when there is no clip", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    goblinsOverlay().show({ ...assets, clipHref: undefined }, values);

    const overlay = document.querySelector("[data-monster-card-overlay]");
    const video = overlay?.querySelector("video");
    const skip = overlay?.querySelector("[data-skip-clip]");
    const text = overlay?.textContent ?? "";

    expect(video === null).toBe(true);
    expect(skip === null).toBe(true);
    expect(overlay?.querySelector("[data-card-step]")?.hasAttribute("hidden")).toBe(
      false,
    );
    expect(text.includes("Goblins")).toBe(true);
    expect(text.includes("Lightning 6")).toBe(true);
    expect(revealedEvents).toEqual([EVENT_CARD_REVEALED]);
  });

  it("keeps the card up when Roll is clicked before a fight", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    goblinsOverlay().show({ ...assets, clipHref: undefined }, values);

    document.querySelector("[data-roll-attack]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      false,
    );
    expect(revealedEvents).toEqual([EVENT_CARD_REVEALED]);
  });

  it("shows the hero's miss and a serious wound together", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    const attack: MonsterAttackDetail = {
      monsterName: "Practice",
      spaceIdentifier: "room",
      heroTotal: 3,
      total: 3,
      result: MONSTER_ATTACK_SERIOUS_WOUND,
    };
    const label = monsterAttackLabel(attack);
    const overlay = goblinsOverlay();
    overlay.show({ ...assets, clipHref: undefined }, values);
    overlay.showResult(label);

    const result = document.querySelector("[data-fight-result]");
    expect(label).toBe("You missed (3). Serious wound (3)");
    expect(result?.textContent).toBe(label);
    expect(result?.hasAttribute("hidden")).toBe(false);
  });

  it("shows the card when the muted clip ends", () => {
    const assets = lookupMonsterCard("Goblins");
    const values = monsterCombatValues("Goblins");
    goblinsOverlay().show(assets, values);

    const video = document.querySelector("video");
    video?.dispatchEvent(new Event("ended"));

    expect(
      document.querySelector("[data-card-step]")?.hasAttribute("hidden"),
    ).toBe(false);
    expect(revealedEvents).toEqual([EVENT_CARD_REVEALED]);
  });
});
