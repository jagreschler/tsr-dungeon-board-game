import { EVENT_TREASURE_FOUND } from "../cards/treasure-card-dealer.ts";
import { treasureFoundDetail } from "../cards/treasure-found-detail.ts";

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
}
