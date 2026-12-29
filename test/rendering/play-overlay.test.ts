import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { monsterDecksWithLevel1 } from "../support/build-game-context-for-test.ts";

function show(
  session: DungeonSession,
  monsterDeck: Deck<string>,
): SVGSVGElement {
  return drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    monsterDeck,
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

function clickHighlight(svg: SVGSVGElement, spaceIdentifier: string): void {
  const highlight = svg.querySelector(
    `[data-move-highlight='${spaceIdentifier}']`,
  );
  highlight?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

describe("PlayOverlay", () => {
  it("moves the piece onto the space of a clicked highlight", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session, new Deck([]));
    const highlight = svg.querySelector("[data-move-highlight]");
    expect(highlight === null).toBe(false);
    if ((highlight instanceof Element) === false) {
      return;
    }
    const spaceIdentifier = highlight.getAttribute("data-move-highlight");

    highlight.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const token = svg.querySelector("[data-piece-kind='hero']");
    expect(token === null).toBe(false);
    if (token === null) {
      return;
    }
    expect(token.getAttribute("data-space-identifier")).toBe(spaceIdentifier);
  });

  it("leaves the reference overlay off until B is pressed", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session, new Deck([]));

    expect(svg.querySelector("[data-reference-overlay]") === null).toBe(true);
  });

  it("draws no debug overlays on its own", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session, new Deck([]));

    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(true);
    expect(svg.querySelector("[data-move-step-labels]") === null).toBe(true);
    expect(svg.hasAttribute("data-stored-link-marks-visible")).toBe(false);
    expect(svg.hasAttribute("data-move-step-labels-visible")).toBe(false);
  });

  it("moves the Hero onto a highlighted space when that glow is clicked", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = show(session, new Deck([]));
    const hallGlow = svg.querySelector(
      "[data-move-highlight='corridor-1098-942']",
    );

    expect(hallGlow === null).toBe(false);
    hallGlow?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const token = svg.querySelector("[data-piece-kind='hero']");
    expect(token?.getAttribute("data-space-identifier")).toBe(
      "corridor-1098-942",
    );
    expect(
      svg.querySelector("[data-move-highlight='corridor-1098-942']") === null,
    ).toBe(true);
    expect(
      svg.querySelector("[data-move-highlight='main-staircase']") === null,
    ).toBe(false);
  });

  it("shows a readable Goblins caption after a real gold-room draw", () => {
    const monsterDeck = new Deck(["Goblins"]);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
    });
    const svg = show(session, monsterDeck);
    document.body.append(svg);
    clickHighlight(svg, "room-level-01-caramel-09");
    document.querySelector("[data-skip-clip]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    const caption = document.querySelector("[data-monster-card-stats]");
    expect(caption?.textContent?.includes("Goblins")).toBe(true);
    expect(caption?.textContent?.includes("Lightning 6")).toBe(true);
    expect(caption?.classList.contains("monster-card-stats-parchment")).toBe(
      true,
    );
  });

  it("draws a Level 1 monster when the Hero enters a gold room", () => {
    const monsterDeck = new Deck(["Skeleton"]);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
    });
    const svg = show(session, monsterDeck);
    document.body.append(svg);

    clickHighlight(svg, "room-level-01-caramel-09");

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.textContent?.includes("Skeleton")).toBe(true);
    expect(svg.querySelector("[data-piece-kind='hero']")?.getAttribute(
      "data-space-identifier",
    )).toBe("room-level-01-caramel-09");
  });

  it("highlights the far side of a secret door only when that door is found", () => {
    const hero = createPiece("hero", "hero", "corridor-1116-212");
    const foundSecretDoor = {
      fromSpaceIdentifier: "corridor-1116-212",
      toSpaceIdentifier: "corridor-1124-272",
    };
    const opened = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      foundSecretDoors: [foundSecretDoor],
    });
    const closed = new DungeonSession(dungeonBoard, dungeonLayout, hero);
    const openedSvg = show(opened, new Deck([]));
    const closedSvg = show(closed, new Deck([]));

    expect(
      openedSvg.querySelector("[data-move-highlight='corridor-1124-272']"),
    ).not.toBeNull();
    expect(
      closedSvg.querySelector("[data-move-highlight='corridor-1124-272']"),
    ).toBeNull();
  });

  it("does not draw in a corridor", () => {
    const monsterDeck = new Deck(["Goblins"]);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
    });
    const svg = show(session, monsterDeck);
    document.body.append(svg);

    clickHighlight(svg, "corridor-1098-942");
    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      true,
    );
  });

  it("draws a Level 2 monster when the Hero enters a Level 2 room", () => {
    const monsterDeck = new Deck(["Goblins"]);
    const monsterDecks = monsterDecksWithLevel1(monsterDeck);
    monsterDecks[2] = new Deck(["Ghouls"]);
    const session = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      createPiece("hero", "hero", "corridor-336-520"),
      { monsterDecks },
    );
    const svg = show(session, monsterDeck);
    document.body.append(svg);

    clickHighlight(svg, "room-level-02-green-01");
    document.querySelector("[data-skip-clip]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    const token = svg.querySelector("[data-piece-kind='hero']");
    expect(token === null).toBe(false);
    if (token !== null) {
      expect(token.getAttribute("data-space-identifier")).toBe(
        "room-level-02-green-01",
      );
    }
    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.textContent?.includes("Ghouls")).toBe(true);
  });
});
