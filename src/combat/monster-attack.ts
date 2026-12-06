import { listen } from "../events/listen.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import { MonsterMissed } from "../events/monster-missed.ts";
import type { Die } from "../secret-doors/die.ts";
import { monsterAttackResult } from "./monster-attack-result.ts";

export class MonsterAttack {
  constructor(private readonly die: Die) {}

  listenForMonsterMissed(fight: EventTarget, events: EventTarget): void {
    listen(fight, MonsterMissed, (event) => {
      this.publishAttack(event, events);
    });
  }

  private publishAttack(event: MonsterMissed, events: EventTarget): void {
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
