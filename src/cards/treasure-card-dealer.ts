import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { Space } from "../board/space.ts";
import { EVENT_MONSTER_KILLED, monsterFightDetail } from "../events/monster-fight-detail.ts";
import type { DroppedTreasure } from "./dropped-treasure.ts";
import type { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import type { TreasureDecks } from "./treasure-decks.ts";
import {
  EVENT_TREASURE_FOUND,
  type TreasureFoundDetail,
} from "../events/treasure-found-detail.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  type ReclaimedCard,
  type TreasureReclaimedDetail,
} from "../events/treasure-reclaimed.ts";

export class TreasureCardDealer extends EventTarget {
  constructor(
    private readonly board: Board,
    private readonly decks: TreasureDecks,
    private readonly heroTreasure: HeroTreasure,
    private readonly droppedTreasure: DroppedTreasure,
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
    const recovered = this.droppedTreasure.collect(fight.spaceIdentifier);
    for (const card of recovered) {
      this.heroTreasure.receive(card);
    }
    if (recovered.length > 0) {
      this.publishReclaimed(recovered);
    }
    const drawn = this.drawRoomCard(space);
    if (drawn === undefined) {
      return;
    }
    this.heroTreasure.receive(drawn);
    this.publishFound(drawn);
  }

  private drawRoomCard(space: Space): TreasureCard | undefined {
    if (space.kind !== "room") {
      return undefined;
    }
    const deck = this.decks[space.level];
    if (deck === undefined) {
      return undefined;
    }
    return deck.draw();
  }

  private publishReclaimed(cards: readonly TreasureCard[]): void {
    const listed: ReclaimedCard[] = [];
    for (const card of cards) {
      listed.push({ name: card.name, gold: card.gold });
    }
    const detail: TreasureReclaimedDetail = {
      cards: listed,
      goldTotal: this.heroTreasure.goldTotal(),
    };
    const reclaimed = new CustomEvent<TreasureReclaimedDetail>(
      EVENT_TREASURE_RECLAIMED,
      { detail },
    );
    this.dispatchEvent(reclaimed);
  }

  private publishFound(card: TreasureCard): void {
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
