import { nearestEmptyCorridorIdentifier } from "../combat/nearest-empty-corridor.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { readBoardPositionsFromStore } from "../repositories/board-position-repository.ts";
import { MoveHero } from "./move-hero.ts";

export class RetreatHeroToCorridor {
  private readonly moveHeroCommand: MoveHero;

  constructor(private readonly gameContext: GameContext) {
    this.moveHeroCommand = new MoveHero(gameContext);
  }

  execute(
    roomIdentifier: string,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
    events: EventTarget,
  ): void {
    const positions = readBoardPositionsFromStore(
      this.gameContext.boardPositionStore,
    );
    const occupied = standingSpace(positions[pieceIdentifier]);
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
    this.moveHeroCommand.execute(pieceIdentifier, destination, events);
  }
}

function standingSpace(spaceIdentifier: string | undefined): string[] {
  if (spaceIdentifier === undefined || spaceIdentifier === "") {
    const empty: string[] = [];
    return empty;
  }
  const occupied = [spaceIdentifier];
  return occupied;
}
