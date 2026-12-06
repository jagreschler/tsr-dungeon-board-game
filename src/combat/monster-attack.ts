import { MonsterAttacked } from "../events/monster-attacked.ts";
import {
  EVENT_MONSTER_MISSED,
  MonsterMissed,
} from "../events/monster-missed.ts";
import type { Die } from "../secret-doors/die.ts";
import { monsterAttackResult } from "./monster-attack-result.ts";

export class MonsterAttack {
  constructor(private readonly die: Die) {}

  listenForMonsterMissed(fight: EventTarget, events: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_MISSED, (event) => {
      this.publishAttack(event, events);
    });
  }

  private publishAttack(event: Event, events: EventTarget): void {
    if ((event instanceof MonsterMissed) === false) {
      return;
    }

    const firstFace = this.die.roll();
    const secondFace = this.die.roll();
    const total = firstFace + secondFace;
    const result = monsterAttackResult(total);
    events.dispatchEvent(
      new MonsterAttacked(
        event.monsterName,
        event.spaceIdentifier,
        event.total,
        total,
        result,
      ),
    );
  }
}
