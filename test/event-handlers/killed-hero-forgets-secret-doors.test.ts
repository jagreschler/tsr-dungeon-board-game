import { describe, expect, it } from "vitest";
import { SecretDoorLossListener } from "../../src/event-handlers/secret-door-loss-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { PlayerSecretDoorRecord } from "../../src/secret-doors/player-secret-door-record.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a killed hero", () => {
  it("forgets the secret doors it found", () => {
    const events = new EventTarget();
    const gameContext = buildGameContextForTest();
    const secretDoors = PlayerSecretDoorRecord.open("hero", gameContext, [
      SECRET_DOOR,
    ]);
    const knownBefore = secretDoors.known().length;
    const listener = new SecretDoorLossListener(secretDoors, events);
    listener.listenForHeroKilled();

    events.dispatchEvent(new HeroKilled("monster", "room", 2, 2));

    expect(knownBefore > 0).toBe(true);
    expect(secretDoors.known().length).toBe(0);
  });
});
