import { monsterCombatValues } from "../catalogs/monster-combat-values.ts";
import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { MonsterCardDrawn } from "../events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { MonsterCardAssetsQuery } from "../queries/monster-card-assets-query.ts";
import { MonsterCardOverlay } from "../rendering/monster-card-overlay.ts";

export class MonsterCardPresenter {
  private readonly overlay: MonsterCardOverlay;

  constructor(overlay: MonsterCardOverlay) {
    this.overlay = overlay;
  }

  listenForMonsterCardDrawn(eventBus: EventBus): void {
    listen(eventBus, MonsterCardDrawn, (event) => {
      this.showCard(event.monsterName, true);
    });
  }

  listenForMonsterCardReplayed(eventBus: EventBus): void {
    listen(eventBus, MonsterCardReplayed, (event) => {
      this.showCard(event.monsterName, false);
    });
  }

  private showCard(monsterName: string, blocksBoard: boolean): void {
    const query = new MonsterCardAssetsQuery();
    const lookedUp = query.call(monsterName);
    const assets = blocksBoard
      ? lookedUp
      : { ...lookedUp, clipHref: undefined };
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, blocksBoard);
  }
}
