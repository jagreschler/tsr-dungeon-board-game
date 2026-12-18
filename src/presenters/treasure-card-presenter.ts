import { listen } from "../events/listen.ts";
import { TreasureFound } from "../events/treasure-found.ts";
import { TreasureReclaimed } from "../events/treasure-reclaimed.ts";
import { TreasureCardOverlay } from "../rendering/treasure-card-overlay.ts";

export class TreasureCardPresenter {
  constructor(private readonly overlay: TreasureCardOverlay) {}

  listenForTreasureFound(dealer: EventTarget): void {
    listen(dealer, TreasureFound, (event) => {
      this.overlay.show(event.name, event.gold);
    });
  }

  listenForTreasureReclaimed(dealer: EventTarget): void {
    listen(dealer, TreasureReclaimed, (event) => {
      this.overlay.showReclaimed(event.cards);
    });
  }
}
