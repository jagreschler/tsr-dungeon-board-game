import { TreasureCardOverlay } from "./treasure-card-overlay.ts";
import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../events/treasure-found.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  TreasureReclaimed,
} from "../events/treasure-reclaimed.ts";

export class TreasureCardPresenter {
  constructor(private readonly overlay: TreasureCardOverlay) {}

  listenForTreasureFound(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      this.overlay.show(event.name, event.gold);
    });
  }

  listenForTreasureReclaimed(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      if ((event instanceof TreasureReclaimed) === false) {
        return;
      }
      this.overlay.showReclaimed(event.cards);
    });
  }
}
