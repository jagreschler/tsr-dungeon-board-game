import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { Space } from "../board/space.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import type { DroppedTreasure } from "../models/dropped-treasure.ts";
import type { HeroTreasure } from "../models/hero-treasure.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { TreasureFound } from "../events/treasure-found.ts";
import {
  type ReclaimedCard,
  TreasureReclaimed,
} from "../events/treasure-reclaimed.ts";

export class TreasureCardDealer extends EventTarget {
  constructor(
    private readonly gameContext: GameContext,
    private readonly board: Board,
    private readonly decks: TreasureDecks,
    private readonly heroTreasure: HeroTreasure,
    private readonly droppedTreasure: DroppedTreasure,
  ) {
    super();
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.onMonsterKilled(event);
    });
  }

  private onMonsterKilled(event: MonsterKilled): void {
    const space = findSpace(this.board, event.spaceIdentifier);
    if (space === undefined) {
      return;
    }
    const recovered = this.droppedTreasure.collect(event.spaceIdentifier);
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
    this.dispatchEvent(
      new TreasureReclaimed(listed, this.heroTreasure.goldTotal()),
    );
  }

  private publishFound(card: TreasureCard): void {
    this.dispatchEvent(
      new TreasureFound(card.name, card.gold, this.heroTreasure.goldTotal()),
    );
  }
}
