import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import { MemoryStore } from "../repositories/memory-store.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import { FairDie, type Die } from "../secret-doors/die.ts";

export type TestStoreOverrides = {
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
  doorStore?: DoorStore;
};

export function buildGameContextForTest(
  die: Die = new FairDie(),
  overrides: TestStoreOverrides = {},
): GameContext {
  const eventBus = new EventBus();
  const clearedRoomStore = overrides.clearedRoomStore ?? new MemoryStore();
  const droppedTreasureStore =
    overrides.droppedTreasureStore ?? new MemoryStore();
  const doorStore = overrides.doorStore ?? new MemoryStore();
  const gameContext: GameContext = {
    die,
    eventBus,
    clearedRoomStore,
    droppedTreasureStore,
    doorStore,
  };
  return gameContext;
}
