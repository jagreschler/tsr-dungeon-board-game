import type { Board } from "../board/board.ts";
import type { BoardLayout } from "../board/space-placement.ts";
import type { Deck } from "../cards/deck.ts";
import { mountMonsterFight } from "../combat/mount-monster-fight.ts";
import type { MonsterFight } from "../combat/monster-fight.ts";
import { EVENT_PLAY_CHANGED } from "../events/play-changed.ts";
import {
  type DungeonSession,
  type Play,
} from "../dungeon-session.ts";
import { GenerateBoard } from "./generate-board.ts";
import { GenerateHeroPiece } from "./generate-hero-piece.ts";
import { GenerateMoveHighlights } from "./generate-move-highlights.ts";
import { mountPlayersPanel } from "./mount-players-panel.ts";
import { mountTreasureCards } from "./mount-treasure-cards.ts";
import { EVENT_OVERLAY_DRAWN, type OverlayDrawnDetail } from "../events/overlay-drawn.ts";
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
    private readonly fight: MonsterFight,
  ) {}

  element(): SVGSVGElement {
    this.listen();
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

  private listen(): void {
    if (this.listening) {
      return;
    }
    this.listening = true;
    this.session.addEventListener(EVENT_PLAY_CHANGED, () => {
      this.paint();
    });
  }

  private paint(): void {
    const play = this.session.play();
    this.draw(play);
    this.publishOverlayDrawn(play);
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

  private draw(play: Play): void {
    if (this.overlay === undefined) {
      return;
    }
    const highlights = new GenerateMoveHighlights(
      this.board,
      this.layout,
      new Set(play.stepCounts.keys()),
    );
    const glow = highlights.element();
    glow.addEventListener("click", (event) => {
      this.onHighlightClick(event);
    });
    const hero = new GenerateHeroPiece(play.piece, this.layout);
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

  private publishOverlayDrawn(play: Play): void {
    if (this.svg === undefined) {
      return;
    }
    if (this.overlay === undefined) {
      return;
    }
    const drawn: OverlayDrawnDetail = {
      svg: this.svg,
      overlay: this.overlay,
      board: this.board,
      layout: this.layout,
      stepCounts: play.stepCounts,
      playerIdentifier: play.playerIdentifier,
      secretDoorsToSearch: play.secretDoorsToSearch,
      foundSecretDoors: play.foundSecretDoors,
      turnHasEnded: play.turnHasEnded,
    };
    this.session.dispatchEvent(
      new CustomEvent<OverlayDrawnDetail>(EVENT_OVERLAY_DRAWN, {
        detail: drawn,
      }),
    );
  }

  private mountFight(): void {
    if (this.fightMounted) {
      return;
    }
    if (this.svg === undefined) {
      return;
    }
    this.fightMounted = true;
    const host = overlayHost(this.svg);
    mountMonsterFight({
      session: this.session,
      host,
      deck: this.monsterDeck,
      fight: this.fight,
    });
  }

  private mountTreasure(): void {
    if (this.treasureMounted) {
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
    if (this.playersMounted) {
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
