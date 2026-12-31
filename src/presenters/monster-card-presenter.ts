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
      this.showDrawnCard(event.monsterName);
    });
  }

  listenForMonsterCardReplayed(eventBus: EventBus): void {
    listen(eventBus, MonsterCardReplayed, (event) => {
      this.showReplayedCard(event.monsterName, event.mustFight);
    });
  }

  private showDrawnCard(monsterName: string): void {
    const query = new MonsterCardAssetsQuery();
    const assets = query.call(monsterName);
    if (monsterName === "Cage Trap") {
      this.overlay.show(assets, undefined, true);
      return;
    }
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, true);
  }

  private showReplayedCard(monsterName: string, mustFight: boolean): void {
    const query = new MonsterCardAssetsQuery();
    const lookedUp = query.call(monsterName);
    const assets = { ...lookedUp, clipHref: undefined };
    if (monsterName === "Cage Trap") {
      this.overlay.show(assets, undefined, mustFight);
      return;
    }
    const combatValues = monsterCombatValues(monsterName);
    this.overlay.show(assets, combatValues, mustFight);
  }
}
