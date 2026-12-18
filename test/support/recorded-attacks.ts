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

export function recordAttacks(session: EventTarget): RecordedMonsterAttack[] {
  const attacks: RecordedMonsterAttack[] = [];
  listen(session, HeroKilled, (event) => {
    recordAttack(attacks, event.total, HeroKilled.eventName);
  });
  listen(session, HeroSeriouslyWounded, (event) => {
    recordAttack(attacks, event.total, HeroSeriouslyWounded.eventName);
  });
  listen(session, HeroLightlyWounded, (event) => {
    recordAttack(attacks, event.total, HeroLightlyWounded.eventName);
  });
  listen(session, HeroStunned, (event) => {
    recordAttack(attacks, event.total, HeroStunned.eventName);
  });
  listen(session, HeroUnharmed, (event) => {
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
