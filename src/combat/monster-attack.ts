import type { Die } from "../secret-doors/die.ts";
import { monsterFightDetail } from "./monster-fight-detail.ts";
import { EVENT_MONSTER_MISSED } from "./monster-fight.ts";
import { monsterAttackResult, type MonsterAttackResult } from "./monster-attack-result.ts";

export const EVENT_MONSTER_ATTACKED = "MonsterAttacked";

export type MonsterAttackDetail = {
  monsterName: string;
  spaceIdentifier: string;
  heroTotal: number;
  total: number;
  result: MonsterAttackResult;
};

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
