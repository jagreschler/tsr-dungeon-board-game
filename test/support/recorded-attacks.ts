import type { EventBus } from "../../src/events/event-bus.ts";
import { listen } from "../../src/events/listen.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../../src/events/hero-seriously-wounded.ts";
import { HeroStunned } from "../../src/events/hero-stunned.ts";
import { HeroUnharmed } from "../../src/events/hero-unharmed.ts";

export type RecordedMonsterAttack = {
  total: number;
  eventName: string;
};

export function recordAttacks(eventBus: EventBus): RecordedMonsterAttack[] {
  const attacks: RecordedMonsterAttack[] = [];
  listen(eventBus, HeroKilled, (event) => {
    recordAttack(attacks, event.total, HeroKilled.eventName);
  });
  listen(eventBus, HeroSeriouslyWounded, (event) => {
    recordAttack(attacks, event.total, HeroSeriouslyWounded.eventName);
  });
  listen(eventBus, HeroLightlyWounded, (event) => {
    recordAttack(attacks, event.total, HeroLightlyWounded.eventName);
  });
  listen(eventBus, HeroStunned, (event) => {
    recordAttack(attacks, event.total, HeroStunned.eventName);
  });
  listen(eventBus, HeroUnharmed, (event) => {
    recordAttack(attacks, event.total, HeroUnharmed.eventName);
  });
  return attacks;
}

function recordAttack(
  attacks: RecordedMonsterAttack[],
  total: number,
  eventName: string,
): void {
  const attack = { total, eventName };
  attacks.push(attack);
}
