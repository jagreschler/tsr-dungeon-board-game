import { EVENT_TREASURE_FOUND } from "../events/treasure-found-detail.ts";
import { treasureFoundDetail } from "../events/treasure-found-detail.ts";
import {
  EVENT_TREASURE_DROPPED,
  treasureDroppedDetail,
} from "../events/treasure-dropped.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  treasureReclaimedDetail,
} from "../events/treasure-reclaimed.ts";

export class HeroGoldTotal {
  private readonly line: HTMLParagraphElement;

  constructor(host: HTMLElement) {
    const line = document.createElement("p");
    line.className = "hero-gold-total";
    line.setAttribute("data-hero-gold", "true");
    host.append(line);
    this.line = line;
  }

  show(goldTotal: number): void {
    this.line.textContent = `Gold ${goldTotal}`;
  }

  listenForTreasureFound(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      const detail = treasureFoundDetail(event);
      if (detail === undefined) {
        return;
      }
      this.show(detail.goldTotal);
    });
  }

  listenForTreasureDropped(source: EventTarget): void {
    source.addEventListener(EVENT_TREASURE_DROPPED, (event) => {
      const detail = treasureDroppedDetail(event);
      if (detail === undefined) {
        return;
      }
      this.show(detail.goldTotal);
    });
  }

  listenForTreasureReclaimed(source: EventTarget): void {
    source.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      const detail = treasureReclaimedDetail(event);
      if (detail === undefined) {
        return;
      }
      this.show(detail.goldTotal);
    });
  }
}
