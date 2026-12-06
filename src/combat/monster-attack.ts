import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";
import { HeroUnharmed } from "../events/hero-unharmed.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import { MonsterMissed } from "../events/monster-missed.ts";
import type { Die } from "../secret-doors/die.ts";
import { monsterAttackResult } from "./monster-attack-result.ts";

export class MonsterAttack {
  constructor(private readonly die: Die) {}

  listenForMonsterMissed(fight: EventTarget, events: EventTarget): void {
    listen(fight, MonsterMissed, (event) => {
      this.attackHero(event, events);
    });
  }

  private attackHero(event: MonsterMissed, events: EventTarget): void {
    const firstFace = this.die.roll();
    const secondFace = this.die.roll();
    const total = firstFace + secondFace;
    const result = monsterAttackResult(total);
    const attacked = new MonsterAttacked(
      event.monsterName,
      event.spaceIdentifier,
      event.total,
      total,
      result,
    );
    events.dispatchEvent(attacked);
    const heroEvent = this.createEventForRoll(event, total);
    events.dispatchEvent(heroEvent);
  }

  private createEventForRoll(event: MonsterMissed, total: number): Event {
    if (total <= 2) {
      const killed = new HeroKilled(
        event.monsterName,
        event.spaceIdentifier,
        event.total,
        total,
      );
      return killed;
    }
    if (total === 3) {
      const wounded = new HeroSeriouslyWounded(
        event.monsterName,
        event.spaceIdentifier,
        event.total,
        total,
      );
      return wounded;
    }
    if (total <= 6) {
      const wounded = new HeroLightlyWounded(
        event.monsterName,
        event.spaceIdentifier,
        event.total,
        total,
      );
      return wounded;
    }
    if (total <= 8) {
      const stunned = new HeroStunned(
        event.monsterName,
        event.spaceIdentifier,
        event.total,
        total,
      );
      return stunned;
    }
    const unharmed = new HeroUnharmed(
      event.monsterName,
      event.spaceIdentifier,
      event.total,
      total,
    );
    return unharmed;
  }
}
