import type { Board } from "../board/board.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import type { EventBus } from "../events/event-bus.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { DroppedTreasure } from "../models/dropped-treasure.ts";
import type { HeroTreasure } from "../models/hero-treasure.ts";
import type { SecretDoorsFound } from "../models/secret-doors-found.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import type { Die } from "../secret-doors/die.ts";

export type GameContext = {
  die: Die;
  eventBus: EventBus;
  clearedRoomStore: ClearedRoomStore;
  droppedTreasureStore: DroppedTreasureStore;
  doorStore: DoorStore;
  board: Board;
  treasureDecks: TreasureDecks;
  heroTreasure: HeroTreasure;
  droppedTreasure: DroppedTreasure;
  clearedRooms: ClearedRooms;
  secretDoorsFound: SecretDoorsFound;
};
