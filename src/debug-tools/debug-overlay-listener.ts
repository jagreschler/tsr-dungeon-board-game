import type { DungeonSession } from "../dungeon-session.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { SpacesAHeroCanMoveToQuery } from "../queries/spaces-a-hero-can-move-to-query.ts";
import { appendMoveStepLabels } from "./append-move-step-labels.ts";
import { appendStoredLinkMarks } from "./append-stored-link-marks.ts";
import type { DebugMode } from "./debug-mode.ts";

export class DebugOverlayListener {
  private readonly debugMode: DebugMode;
  private firstDrawDone = false;

  constructor(debugMode: DebugMode) {
    this.debugMode = debugMode;
  }

  listenForOverlayDrawn(session: DungeonSession): void {
    const gameContext = session.gameContext;
    const eventBus = gameContext.eventBus;
    listen(eventBus, OverlayDrawn, (event) => {
      this.onOverlayDrawn(session, event);
    });
  }

  private onOverlayDrawn(
    session: DungeonSession,
    event: OverlayDrawn,
  ): void {
    const stepCounts = stepCountsForOverlay(session, event);
    appendStoredLinkMarks(event.overlay, event.board, event.layout);
    appendMoveStepLabels(event.overlay, event.layout, stepCounts);
    this.setUpOnFirstDraw(event.svg);
  }

  private setUpOnFirstDraw(svg: SVGSVGElement): void {
    if (this.firstDrawDone === true) {
      return;
    }

    this.firstDrawDone = true;
    if (this.debugMode.hasLinks() === true) {
      svg.setAttribute("data-stored-link-marks-visible", "true");
    }
    if (this.debugMode.hasSteps() === true) {
      svg.setAttribute("data-move-step-labels-visible", "true");
    }
    void import("./bind-reference-overlay.ts").then((module) => {
      module.bindReferenceOverlay(svg, true);
    });
    void import("./bind-move-step-labels.ts").then((module) => {
      module.bindMoveStepLabels(svg, true);
    });
    void import("./bind-stored-link-marks.ts").then((module) => {
      module.bindStoredLinkMarks(svg, true);
    });
  }
}

function stepCountsForOverlay(
  session: DungeonSession,
  event: OverlayDrawn,
): Map<string, number> {
  const heroTurnState = session.heroTurnState();
  if (heroTurnState.turnHasEnded === true) {
    return new Map();
  }

  const piece = heroTurnState.piece;
  const clearedRooms = session.clearedRooms;
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(event.board);
  const stepCounts = spacesAHeroCanMoveToQuery.call(
    piece.spaceIdentifier,
    event.foundSecretDoors,
    [],
    clearedRooms.spaceIdentifiers(),
  );
  return stepCounts;
}
