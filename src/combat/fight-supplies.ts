import type { Board } from "../board/board.ts";
import { TreasureCardDealer } from "../cards/treasure-card-dealer.ts";
import { shuffledLevel1MonsterDeck } from "../catalogs/level-1-monster-deck.ts";
import {
  shuffledTreasureDecks,
  type TreasureDecks,
} from "../catalogs/treasure-decks.ts";
import type { CharacterClass } from "../models/character-class.ts";
import { ClearedRooms } from "../models/cleared-rooms.ts";
import { Deck } from "../models/deck.ts";
import { DroppedTreasure } from "../models/dropped-treasure.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import type { Die } from "../secret-doors/die.ts";
import {
  HeroAttackMonster,
  listenForResolvedFight,
} from "./hero-attack-monster.ts";

export type FightSupplyOptions = {
  monsterDeck?: Deck<string>;
  fight?: HeroAttackMonster;
  treasureDecks?: TreasureDecks;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
};

export type FightSupplies = {
  monsterDeck: Deck<string>;
  fight: HeroAttackMonster;
  heroTreasure: HeroTreasure;
  treasureDealer: TreasureCardDealer;
  droppedTreasure: DroppedTreasure;
  clearedRooms: ClearedRooms;
};

export type FightSupplyRequest = {
  session: EventTarget;
  board: Board;
  characterClass: CharacterClass;
  die: Die;
  onFightResolved: () => void;
  options?: FightSupplyOptions;
};

export function openFightSupplies(request: FightSupplyRequest): FightSupplies {
  const session = request.session;
  const board = request.board;
  const characterClass = request.characterClass;
  const die = request.die;
  const onFightResolved = request.onFightResolved;
  const options = request.options ?? {};
  const monsterDeck = options.monsterDeck ?? shuffledLevel1MonsterDeck();
  const fight = options.fight ?? new HeroAttackMonster(characterClass, die);
  const heroTreasure = new HeroTreasure();
  const droppedTreasure = new DroppedTreasure(options.droppedTreasureStore);
  const treasureDecks = options.treasureDecks ?? shuffledTreasureDecks();
  const treasureDealer = new TreasureCardDealer(
    board,
    treasureDecks,
    heroTreasure,
    droppedTreasure,
  );
  treasureDealer.listenForMonsterKilled(fight);
  fight.listenForTurnBegan(session);
  const clearedRooms = new ClearedRooms(options.clearedRoomStore);
  clearedRooms.listenForMonsterKilled(fight);
  listenForResolvedFight(fight, onFightResolved);
  return {
    monsterDeck,
    fight,
    heroTreasure,
    treasureDealer,
    droppedTreasure,
    clearedRooms,
  };
}
