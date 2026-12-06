import type { Board } from "../board/board.ts";
import type { DroppedTreasure } from "../cards/dropped-treasure.ts";
import type { HeroTreasure } from "../cards/hero-treasure.ts";
import type { Die } from "../secret-doors/die.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import type { Turn } from "../turns/turn.ts";
import type { ClearedRooms } from "./cleared-rooms.ts";
import { MonsterAttack } from "./monster-attack.ts";
import { MonsterAttackAftermath } from "./monster-attack-aftermath.ts";
import type { MonsterFight } from "./monster-fight.ts";

export function listenForMonsterAttack(input: {
  board: Board;
  secretDoors: SecretDoorDiscoveries;
  turn: Turn;
  clearedRooms: ClearedRooms;
  heroSpaceIdentifier: () => string;
  moveHero: (spaceIdentifier: string) => void;
  heroTreasure: HeroTreasure;
  droppedTreasure: DroppedTreasure;
  events: EventTarget;
  die: Die;
  fight: MonsterFight;
}): void {
  const monsterAttack = new MonsterAttack(input.die);
  monsterAttack.listenForMonsterMissed(input.fight, input.events);
  const aftermath = new MonsterAttackAftermath({
    board: input.board,
    secretDoors: input.secretDoors,
    turn: input.turn,
    clearedRooms: input.clearedRooms,
    heroSpaceIdentifier: input.heroSpaceIdentifier,
    moveHero: input.moveHero,
    heroTreasure: input.heroTreasure,
    droppedTreasure: input.droppedTreasure,
    events: input.events,
  });
  aftermath.listenForMonsterAttacked();
}
