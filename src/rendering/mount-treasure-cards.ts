import { TreasureCardOverlay } from "../cards/treasure-card-overlay.ts";
import { TreasureCardPresenter } from "../cards/treasure-card-presenter.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { listen } from "../events/listen.ts";
import { SpaceLeft } from "../events/space-left.ts";
import { TurnBegan } from "../events/turn-began.ts";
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
  listen(session, TurnBegan, () => {
    overlay.dismiss();
  });
  listen(session, SpaceLeft, () => {
    overlay.dismiss();
  });
}
