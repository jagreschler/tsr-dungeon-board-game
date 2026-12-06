import { TreasureCardOverlay } from "./treasure-card-overlay.ts";
import { EVENT_TREASURE_FOUND } from "../events/treasure-found-detail.ts";
import { treasureFoundDetail } from "../events/treasure-found-detail.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  treasureReclaimedDetail,
} from "../events/treasure-reclaimed.ts";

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

  listenForTreasureReclaimed(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      const detail = treasureReclaimedDetail(event);
      if (detail === undefined) {
        return;
      }
      this.overlay.showReclaimed(detail.cards);
    });
  }
}
