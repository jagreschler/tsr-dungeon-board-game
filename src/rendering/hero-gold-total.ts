import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { TreasureDropped } from "../events/treasure-dropped.ts";
import { TreasureFound } from "../events/treasure-found.ts";
import { TreasureReclaimed } from "../events/treasure-reclaimed.ts";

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
    listen(dealer, TreasureFound, (event) => {
      this.show(event.goldTotal);
    });
  }

  listenForTreasureDropped(eventBus: EventBus): void {
    listen(eventBus, TreasureDropped, (event) => {
      this.show(event.goldTotal);
    });
  }

  listenForTreasureReclaimed(source: EventTarget): void {
    listen(source, TreasureReclaimed, (event) => {
      this.show(event.goldTotal);
    });
  }
}
