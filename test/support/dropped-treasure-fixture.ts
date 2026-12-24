import type { Board } from "../../src/models/board.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { buildGameContextForTest } from "./build-game-context-for-test.ts";

export const roomIdentifier = "green-room";

export function treasureHeldAfterNextKill(
  dropped: DroppedTreasure,
): HeroTreasure {
  const heldTreasure = new HeroTreasure();
  const gameContext = buildGameContextForTest(new FairDie(), {
    board: oneRoom(),
    treasureDecks: emptyDecks(),
    heroTreasure: heldTreasure,
    droppedTreasure: dropped,
  });
  const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
    gameContext,
  );
  reclaimDroppedTreasureListener.listenForMonsterKilled();
  const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
  const eventBus = gameContext.eventBus;
  eventBus.publish(killed);
  return heldTreasure;
}

export function cardsFromTheNextKill(dropped: DroppedTreasure): number {
  const heldTreasure = treasureHeldAfterNextKill(dropped);
  const held = heldTreasure.heldCards();
  return held.length;
}

function oneRoom(): Board {
  const board: Board = {
    spaces: [createRoom(roomIdentifier, 1)],
    connections: [],
  };
  return board;
}

function emptyDecks(): TreasureDecks {
  const empty = new Deck<TreasureCard>([]);
  const decks: TreasureDecks = {
    1: empty,
    2: empty,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
  return decks;
}
