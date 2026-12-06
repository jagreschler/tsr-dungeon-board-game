import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import { monsterFightDetail } from "../combat/monster-fight-detail.ts";
import { EVENT_MONSTER_KILLED } from "../combat/monster-fight.ts";
import type { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureDecks } from "./treasure-decks.ts";
import type { TreasureFoundDetail } from "./treasure-found-detail.ts";

export const EVENT_TREASURE_FOUND = "TreasureFound";

export class TreasureCardDealer extends EventTarget {
  constructor(
    private readonly board: Board,
    private readonly decks: TreasureDecks,
    private readonly heroTreasure: HeroTreasure,
  ) {
    super();
  }

  listenForMonsterKilled(fight: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
      this.onMonsterKilled(event);
    });
  }

  private onMonsterKilled(event: Event): void {
    const fight = monsterFightDetail(event);
    if (fight === undefined) {
      return;
    }
    const space = findSpace(this.board, fight.spaceIdentifier);
    if (space === undefined) {
      return;
    }
    if (space.kind !== "room") {
      return;
    }
    const deck = this.decks[space.level];
    if (deck === undefined) {
      return;
    }
    const card = deck.draw();
    if (card === undefined) {
      return;
    }
    this.heroTreasure.receive(card);
    const detail: TreasureFoundDetail = {
      name: card.name,
      gold: card.gold,
      goldTotal: this.heroTreasure.goldTotal(),
    };
    const found = new CustomEvent<TreasureFoundDetail>(EVENT_TREASURE_FOUND, {
      detail,
    });
    this.dispatchEvent(found);
  }
}
