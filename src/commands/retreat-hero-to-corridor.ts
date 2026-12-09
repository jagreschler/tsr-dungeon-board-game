import { nearestEmptyCorridorIdentifier } from "../combat/nearest-empty-corridor.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export class RetreatHeroToCorridor {
  constructor(private readonly gameContext: GameContext) {}

  execute(
    roomIdentifier: string,
    moveHero: (spaceIdentifier: string) => void,
    heroSpaceIdentifier: () => string,
    usableSecretDoors: () => readonly SecretDoor[],
  ): void {
    const occupied = [heroSpaceIdentifier()];
    const doors = usableSecretDoors();
    const clearedRooms = this.gameContext.clearedRooms.spaceIdentifiers();
    const destination = nearestEmptyCorridorIdentifier(
      this.gameContext.board,
      roomIdentifier,
      doors,
      occupied,
      clearedRooms,
    );
    if (destination === undefined) {
      return;
    }
    moveHero(destination);
  }
}
