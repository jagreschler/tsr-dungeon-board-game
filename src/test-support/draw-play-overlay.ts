import type { Board } from "../board/board.ts";
import type { BoardLayout } from "../board/space-placement.ts";
import type { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import type { Deck } from "../models/deck.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { PlayOverlay } from "../rendering/play-overlay.ts";

export function drawPlayOverlay(
  session: DungeonSession,
  board: Board,
  layout: BoardLayout,
  monsterDeck: Deck<string>,
  fight: HeroAttackMonster,
): SVGSVGElement {
  const overlay = new PlayOverlay(
    session,
    board,
    layout,
    monsterDeck,
    fight,
  );
  return overlay.element();
}
