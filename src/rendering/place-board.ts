import {
  EVENT_BOARD_DRAWING,
  EVENT_BOARD_DRAWN,
  type BoardDrawnDetail,
} from "../events/board-events.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { GraveMarkers } from "./grave-markers.ts";
import { PlayOverlay } from "./play-overlay.ts";

export function placeBoard(
  host: HTMLElement,
  session: DungeonSession,
): SVGSVGElement {
  session.dispatchEvent(new CustomEvent(EVENT_BOARD_DRAWING));
  const graveMarkers = new GraveMarkers(session.board, session.layout);
  graveMarkers.listen(session.clearedRooms, session);
  const playOverlay = new PlayOverlay(
    session,
    session.board,
    session.layout,
    session.monsterDeck,
    session.fight,
  );
  const board = playOverlay.element();
  host.append(board);
  session.dispatchEvent(
    new CustomEvent<BoardDrawnDetail>(EVENT_BOARD_DRAWN, {
      detail: { svg: board },
    }),
  );
  return board;
}
