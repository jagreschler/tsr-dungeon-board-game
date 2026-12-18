import type { Board } from "../models/board.ts";
import type { BoardLayout } from "../models/space-placement.ts";
import type { Deck } from "../models/deck.ts";
import type { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { TurnBegan } from "../events/turn-began.ts";
import { TurnEnded } from "../events/turn-ended.ts";
import type { DungeonSession, HeroTurnState } from "../dungeon-session.ts";
import { GenerateBoard } from "./generate-board.ts";
import { GenerateHeroPiece } from "./generate-hero-piece.ts";
import { GenerateMoveHighlights } from "./generate-move-highlights.ts";
import { mountMonsterFight } from "./mount-monster-fight.ts";
import { mountPlayersPanel } from "./mount-players-panel.ts";
import { mountTreasureCards } from "./mount-treasure-cards.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

export class PlayOverlay {
  private svg: SVGSVGElement | undefined;
  private overlay: SVGGElement | undefined;
  private listening = false;
  private fightMounted = false;
  private treasureMounted = false;
  private playersMounted = false;

  constructor(
    private readonly session: DungeonSession,
    private readonly board: Board,
    private readonly layout: BoardLayout,
    private readonly monsterDeck: Deck<string>,
    private readonly fight: HeroAttackMonster,
  ) {}

  element(): SVGSVGElement {
    this.listenForRedraw();
    this.ensureSvg();
    this.paint();
    this.mountFight();
    this.mountTreasure();
    this.mountPlayers();
    if (this.svg === undefined) {
      throw new Error("Play overlay did not draw a board.");
    }
    return this.svg;
  }

  private listenForRedraw(): void {
    if (this.listening === true) {
      return;
    }
    this.listening = true;
    const gameContext = this.session.gameContext;
    const eventBus = gameContext.eventBus;
    listen(eventBus, HeroMoved, () => {
      this.paint();
    });
    listen(eventBus, TurnBegan, () => {
      this.paint();
    });
    listen(eventBus, TurnEnded, () => {
      this.paint();
    });
  }

  private paint(): void {
    const heroTurnState = this.session.heroTurnState();
    this.draw(heroTurnState);
    this.publishOverlayDrawn(heroTurnState);
  }

  private ensureSvg(): void {
    if (this.svg !== undefined) {
      return;
    }
    const board = new GenerateBoard(this.board, this.layout);
    const svg = board.svg();
    const overlay = document.createElementNS(SVG_NAMESPACE, "g");
    overlay.setAttribute("data-play-overlay", "true");
    svg.append(overlay);
    this.svg = svg;
    this.overlay = overlay;
  }

  private draw(heroTurnState: HeroTurnState): void {
    if (this.overlay === undefined) {
      return;
    }
    const highlights = new GenerateMoveHighlights(
      this.board,
      this.layout,
      heroTurnState.spacesHeroCanMoveTo,
    );
    const glow = highlights.element();
    glow.addEventListener("click", (event) => {
      this.onHighlightClick(event);
    });
    const hero = new GenerateHeroPiece(heroTurnState.piece, this.layout);
    const token = hero.element();
    this.overlay.replaceChildren(glow, token);
  }

  private onHighlightClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const highlight = target.closest("[data-move-highlight]");
    if (highlight === null) {
      return;
    }
    const spaceIdentifier = highlight.getAttribute("data-move-highlight");
    if (spaceIdentifier === null) {
      return;
    }
    this.session.moveTo(spaceIdentifier);
  }

  private publishOverlayDrawn(heroTurnState: HeroTurnState): void {
    if (this.svg === undefined) {
      return;
    }
    if (this.overlay === undefined) {
      return;
    }
    const gameContext = this.session.gameContext;
    const eventBus = gameContext.eventBus;
    const overlayDrawn = new OverlayDrawn(
      this.svg,
      this.overlay,
      this.board,
      this.layout,
      heroTurnState.playerIdentifier,
      heroTurnState.secretDoorsToSearch,
      heroTurnState.foundSecretDoors,
    );
    eventBus.publish(overlayDrawn);
  }

  private mountFight(): void {
    if (this.fightMounted === true) {
      return;
    }
    if (this.svg === undefined) {
      return;
    }
    this.fightMounted = true;
    const host = overlayHost(this.svg);
    const characterClass = this.session.characterClass;
    const gameContext = this.session.gameContext;
    mountMonsterFight({
      host,
      deck: this.monsterDeck,
      fight: this.fight,
      characterClass,
      gameContext,
    });
  }

  private mountTreasure(): void {
    if (this.treasureMounted === true) {
      return;
    }
    if (this.svg === undefined) {
      return;
    }
    this.treasureMounted = true;
    const host = overlayHost(this.svg);
    mountTreasureCards(host, this.session);
  }

  private mountPlayers(): void {
    if (this.playersMounted === true) {
      return;
    }
    if (this.svg === undefined) {
      return;
    }
    this.playersMounted = true;
    const host = overlayHost(this.svg);
    mountPlayersPanel(host, this.session);
  }
}

function overlayHost(svg: SVGSVGElement): HTMLElement {
  const app = svg.closest("#app");
  if (app instanceof HTMLElement) {
    return app;
  }
  if (svg.parentElement instanceof HTMLElement) {
    return svg.parentElement;
  }
  return document.body;
}
