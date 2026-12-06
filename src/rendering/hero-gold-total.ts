import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../events/treasure-found.ts";
import {
  EVENT_TREASURE_DROPPED,
  TreasureDropped,
} from "../events/treasure-dropped.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  TreasureReclaimed,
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
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      this.show(event.goldTotal);
    });
  }

  listenForTreasureDropped(source: EventTarget): void {
    source.addEventListener(EVENT_TREASURE_DROPPED, (event) => {
      if ((event instanceof TreasureDropped) === false) {
        return;
      }
      this.show(event.goldTotal);
    });
  }

  listenForTreasureReclaimed(source: EventTarget): void {
    source.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      if ((event instanceof TreasureReclaimed) === false) {
        return;
      }
      this.show(event.goldTotal);
    });
  }
}
