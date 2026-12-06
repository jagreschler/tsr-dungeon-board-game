import type { Board } from "../board/board.ts";
import { startSpaceIdentifier } from "../board/start-space-identifier.ts";
import type { PlayerSecretDoors } from "../secret-doors/player-secret-doors.ts";
import type { Turn } from "../turns/turn.ts";
import type { ClearedRooms } from "./cleared-rooms.ts";
import { monsterAttackDetail } from "./monster-attack-detail.ts";
import {
  reactionToMonsterAttack,
  type MonsterAttackReaction,
} from "./monster-attack-reaction.ts";
import { EVENT_MONSTER_ATTACKED } from "./monster-attack.ts";
import { nearestEmptyCorridorIdentifier } from "./nearest-empty-corridor.ts";

export type MonsterAttackAftermathParts = {
  board: Board;
  secretDoors: PlayerSecretDoors;
  turn: Turn;
  clearedRooms: ClearedRooms;
  heroSpaceIdentifier: () => string;
  moveHero: (spaceIdentifier: string) => void;
};

export class MonsterAttackAftermath {
  private readonly board: Board;
  private readonly secretDoors: PlayerSecretDoors;
  private readonly turn: Turn;
  private readonly clearedRooms: ClearedRooms;
  private readonly heroSpaceIdentifier: () => string;
  private readonly moveHero: (spaceIdentifier: string) => void;

  constructor(parts: MonsterAttackAftermathParts) {
    this.board = parts.board;
    this.secretDoors = parts.secretDoors;
    this.turn = parts.turn;
    this.clearedRooms = parts.clearedRooms;
    this.heroSpaceIdentifier = parts.heroSpaceIdentifier;
    this.moveHero = parts.moveHero;
  }

  listen(events: EventTarget): void {
    events.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
      this.apply(event);
    });
  }

  private apply(event: Event): void {
    const detail = monsterAttackDetail(event);
    if (detail === undefined) {
      return;
    }
    const reaction = reactionToMonsterAttack(detail.result);
    if (reaction.forgetsSecretDoors) {
      this.secretDoors.forget();
    }
    if (reaction.skipsNextTurn) {
      this.turn.skipNextTurn();
    }
    const destination = this.spaceAfterAttack(reaction, detail.spaceIdentifier);
    if (destination === undefined) {
      return;
    }
    this.moveHero(destination);
  }

  private spaceAfterAttack(
    reaction: MonsterAttackReaction,
    roomIdentifier: string,
  ): string | undefined {
    if (reaction.goesToStart) {
      return startSpaceIdentifier(this.board);
    }
    if (reaction.retreatsToCorridor === false) {
      return undefined;
    }
    const occupied = [this.heroSpaceIdentifier()];
    return nearestEmptyCorridorIdentifier(
      this.board,
      roomIdentifier,
      this.secretDoors.usable(),
      occupied,
      this.clearedRooms.spaceIdentifiers(),
    );
  }
}
