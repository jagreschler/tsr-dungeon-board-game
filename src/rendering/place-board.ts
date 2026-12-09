import { BoardDrawing } from "../events/board-drawing.ts";
import { BoardDrawn } from "../events/board-drawn.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { GraveMarkers } from "./grave-markers.ts";
import { PlayOverlay } from "./play-overlay.ts";

export function placeBoard(
  host: HTMLElement,
  session: DungeonSession,
): SVGSVGElement {
  session.dispatchEvent(new BoardDrawing());
  const graveMarkers = new GraveMarkers(session.board, session.layout);
  graveMarkers.listenForGraveEvents(
    session.clearedRooms,
    session.gameContext.eventBus,
    session,
  );
  const playOverlay = new PlayOverlay(
    session,
    session.board,
    session.layout,
    session.monsterDeck,
    session.fight,
  );
  const board = playOverlay.element();
  host.append(board);
  session.dispatchEvent(new BoardDrawn(board));
  return board;
}
