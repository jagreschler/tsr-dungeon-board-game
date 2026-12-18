import { TreasureCardOverlay } from "../cards/treasure-card-overlay.ts";
import { TreasureCardPresenter } from "../cards/treasure-card-presenter.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { listen } from "../events/listen.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { TurnBegan } from "../events/turn-began.ts";
import { HeroGoldTotal } from "./hero-gold-total.ts";

export function mountTreasureCards(
  host: HTMLElement,
  session: DungeonSession,
): void {
  const overlay = new TreasureCardOverlay(host);
  const presenter = new TreasureCardPresenter(overlay);
  const eventBus = session.gameContext.eventBus;
  presenter.listenForTreasureReclaimed(eventBus);
  presenter.listenForTreasureFound(eventBus);
  const goldTotal = new HeroGoldTotal(host);
  goldTotal.show(session.heroTreasure.goldTotal());
  goldTotal.listenForTreasureReclaimed(eventBus);
  goldTotal.listenForTreasureFound(eventBus);
  goldTotal.listenForTreasureDropped(eventBus);
  listen(eventBus, TurnBegan, () => {
    overlay.dismiss();
  });
  listen(eventBus, HeroMoved, () => {
    overlay.dismiss();
  });
}
