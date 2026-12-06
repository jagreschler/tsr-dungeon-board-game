import { lookupMonsterCard } from "./lookup-monster-card.ts";
import { monsterCombatValues } from "./monster-combat-values.ts";
import { MonsterCardOverlay } from "./monster-card-overlay.ts";
import {
  EVENT_MONSTER_CARD_DRAWN,
  MonsterCardDrawn,
} from "../events/monster-card-drawn.ts";
import {
  EVENT_MONSTER_CARD_REPLAYED,
  MonsterCardReplayed,
} from "../events/monster-card-replayed.ts";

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
    if ((event instanceof MonsterCardDrawn) === false) {
      if ((event instanceof MonsterCardReplayed) === false) {
        return;
      }
    }
    const monsterName = event.monsterName;
    const lookedUp = lookupMonsterCard(monsterName);
    const assets = blocksBoard
      ? lookedUp
      : { ...lookedUp, clipHref: undefined };
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, blocksBoard);
  }
}
