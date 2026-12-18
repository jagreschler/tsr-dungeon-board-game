import type { Board } from "../../src/models/board.ts";
import type { BoardLayout } from "../../src/models/space-placement.ts";
import type { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import type { Deck } from "../../src/models/deck.ts";
import type { DungeonSession } from "../../src/dungeon-session.ts";
import { PlayOverlay } from "../../src/rendering/play-overlay.ts";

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
