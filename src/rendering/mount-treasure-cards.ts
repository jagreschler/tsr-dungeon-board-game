import { TreasureCardOverlay } from "../cards/treasure-card-overlay.ts";
import { TreasureCardPresenter } from "../cards/treasure-card-presenter.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { EVENT_SPACE_LEFT } from "../events/space-left.ts";
import { EVENT_TURN_BEGAN } from "../events/turn-began.ts";
import { HeroGoldTotal } from "./hero-gold-total.ts";

export function mountTreasureCards(
  host: HTMLElement,
  session: DungeonSession,
): void {
  const overlay = new TreasureCardOverlay(host);
  const presenter = new TreasureCardPresenter(overlay);
  presenter.listenForTreasureReclaimed(session.treasureDealer);
  presenter.listenForTreasureFound(session.treasureDealer);
  const goldTotal = new HeroGoldTotal(host);
  goldTotal.show(session.heroTreasure.goldTotal());
  goldTotal.listenForTreasureReclaimed(session.treasureDealer);
  goldTotal.listenForTreasureFound(session.treasureDealer);
  goldTotal.listenForTreasureDropped(session);
  session.addEventListener(EVENT_TURN_BEGAN, () => {
    overlay.dismiss();
  });
  session.addEventListener(EVENT_SPACE_LEFT, () => {
    overlay.dismiss();
  });
}
