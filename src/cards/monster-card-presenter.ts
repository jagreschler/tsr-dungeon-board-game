import { monsterCombatValues } from "../catalogs/monster-combat-values.ts";
import { listen } from "../events/listen.ts";
import { MonsterCardDrawn } from "../events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { lookupMonsterCard } from "./lookup-monster-card.ts";
import { MonsterCardOverlay } from "./monster-card-overlay.ts";

export class MonsterCardPresenter {
  constructor(private readonly overlay: MonsterCardOverlay) {}

  listenForMonsterCardDrawn(dealer: EventTarget): void {
    listen(dealer, MonsterCardDrawn, (event) => {
      this.showCard(event.monsterName, true);
    });
  }

  listenForMonsterCardReplayed(dealer: EventTarget): void {
    listen(dealer, MonsterCardReplayed, (event) => {
      this.showCard(event.monsterName, false);
    });
  }

  private showCard(monsterName: string, blocksBoard: boolean): void {
    const lookedUp = lookupMonsterCard(monsterName);
    const assets = blocksBoard
      ? lookedUp
      : { ...lookedUp, clipHref: undefined };
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, blocksBoard);
  }
}
