import { describe, expect, it } from "vitest";
import { ReloadPageListener } from "../../src/event-handlers/reload-page-listener.ts";
import { DataStoresReset } from "../../src/events/data-stores-reset.ts";
import { EventBus } from "../../src/events/event-bus.ts";
import { NewGameStarted } from "../../src/events/new-game-started.ts";

describe("ReloadPageListener", () => {
  it("runs reloadPage once for DataStoresReset and never for NewGameStarted alone", () => {
    const eventBus = new EventBus();
    let reloads = 0;
    const reloadPageListener = new ReloadPageListener(eventBus, () => {
      reloads += 1;
    });
    reloadPageListener.listenForDataStoresReset();

    const started = new NewGameStarted();
    eventBus.publish(started);
    expect(reloads).toBe(0);

    const firstReset = new DataStoresReset();
    eventBus.publish(firstReset);
    const secondReset = new DataStoresReset();
    eventBus.publish(secondReset);

    expect(reloads).toBe(2);
  });
});
