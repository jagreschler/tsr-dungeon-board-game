import { afterEach, describe, expect, it } from "vitest";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a monster roll of 2", () => {
  it("publishes HeroKilled", () => {
    const fight = prepareMissedFight(2);
    let heard = false;
    let total = 0;
    listen(fight.session, HeroKilled, (event) => {
      heard = true;
      total = event.total;
    });

    fight.roll();

    expect(heard).toBe(true);
    expect(total).toBe(2);
  });
});
