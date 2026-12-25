import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { DataStoresReset } from "../events/data-stores-reset.ts";

export class ReloadPageListener {
  private readonly eventBus: EventBus;
  private readonly reloadPage: () => void;

  constructor(eventBus: EventBus, reloadPage: () => void) {
    this.eventBus = eventBus;
    this.reloadPage = reloadPage;
  }

  listenForDataStoresReset(): void {
    listen(this.eventBus, DataStoresReset, () => {
      this.reloadPage();
    });
  }
}
