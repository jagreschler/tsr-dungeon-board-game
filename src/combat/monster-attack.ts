import {
  EVENT_MONSTER_ATTACKED,
  type MonsterAttackDetail,
} from "../events/monster-attack-detail.ts";
import {
  EVENT_MONSTER_MISSED,
  monsterFightDetail,
} from "../events/monster-fight-detail.ts";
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
    const fight = monsterFightDetail(event);
    if (fight === undefined) {
      return;
    }

    const firstFace = this.die.roll();
    const secondFace = this.die.roll();
    const total = firstFace + secondFace;
    const result = monsterAttackResult(total);
    const heroTotal = fight.total;
    const detail: MonsterAttackDetail = {
      monsterName: fight.monsterName,
      spaceIdentifier: fight.spaceIdentifier,
      heroTotal,
      total,
      result,
    };
    events.dispatchEvent(
      new CustomEvent<MonsterAttackDetail>(EVENT_MONSTER_ATTACKED, {
        detail,
      }),
    );
  }
}
