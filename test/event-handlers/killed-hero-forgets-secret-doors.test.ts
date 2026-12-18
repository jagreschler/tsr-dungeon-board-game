import { describe, expect, it } from "vitest";
import { ForgetSecretDoorsListener } from "../../src/event-handlers/forget-secret-doors-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { KnownSecretDoorsQuery } from "../../src/queries/known-secret-doors-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a killed hero", () => {
  it("forgets the secret doors it found", () => {
    const events = new EventTarget();
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const knownSecretDoorsQuery = new KnownSecretDoorsQuery(gameContext);
    const knownBefore = knownSecretDoorsQuery.call("hero");
    const listener = new ForgetSecretDoorsListener(gameContext);
    listener.listenForHeroKilled(events, "hero");

    events.dispatchEvent(new HeroKilled("monster", "room", 2, 2));

    const knownAfter = knownSecretDoorsQuery.call("hero");
    expect(knownBefore.length > 0).toBe(true);
    expect(knownAfter.length).toBe(0);
  });
});
