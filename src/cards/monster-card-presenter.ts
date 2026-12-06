import { lookupMonsterCard } from "./lookup-monster-card.ts";
import { monsterCombatValues } from "./monster-combat-values.ts";
import { MonsterCardOverlay } from "./monster-card-overlay.ts";
import {
  EVENT_MONSTER_CARD_DRAWN,
  EVENT_MONSTER_CARD_REPLAYED,
} from "../events/monster-card.ts";

export class MonsterCardPresenter {
  constructor(private readonly overlay: MonsterCardOverlay) {}

  listenForMonsterCardDrawn(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      this.showCard(event, true);
    });
  }

  listenForMonsterCardReplayed(dealer: EventTarget): void {
    dealer.addEventListener(EVENT_MONSTER_CARD_REPLAYED, (event) => {
      this.showCard(event, false);
    });
  }

  private showCard(event: Event, blocksBoard: boolean): void {
    if ((event instanceof CustomEvent) === false) {
      return;
    }

    const monsterName = event.detail.monsterName;
    if (typeof monsterName !== "string") {
      return;
    }

    const lookedUp = lookupMonsterCard(monsterName);
    const assets = blocksBoard
      ? lookedUp
      : { ...lookedUp, clipHref: undefined };
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, blocksBoard);
  }
}
