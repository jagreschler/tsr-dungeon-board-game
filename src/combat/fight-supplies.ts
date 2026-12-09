import { shuffledLevel1MonsterDeck } from "../catalogs/level-1-monster-deck.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { ClearedRooms } from "../models/cleared-rooms.ts";
import { Deck } from "../models/deck.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import {
  HeroAttackMonster,
  listenForResolvedFight,
} from "./hero-attack-monster.ts";

export type FightSupplyOptions = {
  monsterDeck?: Deck<string>;
  fight?: HeroAttackMonster;
  eventBus?: EventBus;
  treasureDecks?: TreasureDecks;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
};

export type FightSupplies = {
  monsterDeck: Deck<string>;
  fight: HeroAttackMonster;
  clearedRooms: ClearedRooms;
};

export type FightSupplyRequest = {
  session: EventTarget;
  gameContext: GameContext;
  onFightResolved: () => void;
  options?: FightSupplyOptions;
};

export function openFightSupplies(request: FightSupplyRequest): FightSupplies {
  const session = request.session;
  const gameContext = request.gameContext;
  const eventBus = gameContext.eventBus;
  const onFightResolved = request.onFightResolved;
  const options = request.options ?? {};
  const monsterDeck = options.monsterDeck ?? shuffledLevel1MonsterDeck();
  const fight = options.fight ?? new HeroAttackMonster(gameContext);
  fight.listenForTurnBegan(session);
  const clearedRooms = new ClearedRooms(gameContext);
  clearedRooms.listenForMonsterKilled();
  listenForResolvedFight(eventBus, onFightResolved);
  const supplies: FightSupplies = {
    monsterDeck,
    fight,
    clearedRooms,
  };
  return supplies;
}
