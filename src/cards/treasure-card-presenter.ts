import { TreasureCardOverlay } from "./treasure-card-overlay.ts";
import { EVENT_TREASURE_FOUND } from "./treasure-card-dealer.ts";
import { treasureFoundDetail } from "./treasure-found-detail.ts";

export class TreasureCardPresenter {
  constructor(private readonly overlay: TreasureCardOverlay) {}

  listenForTreasureFound(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      const detail = treasureFoundDetail(event);
      if (detail === undefined) {
        return;
      }
      this.overlay.show(detail.name, detail.gold);
    });
  }
}
