import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { ListSecretDoorsBorderingSpace } from "./list-secret-doors-bordering-space.ts";

export class SpaceBordersSecretDoor {
  private readonly listSecretDoorsBorderingSpaceQuery: ListSecretDoorsBorderingSpace;

  constructor(private readonly gameContext: GameContext) {
    this.listSecretDoorsBorderingSpaceQuery = new ListSecretDoorsBorderingSpace(
      gameContext,
    );
  }

  execute(pieceIdentifier: string, spaceIdentifier: string): boolean {
    const doors = SecretDoorDiscoveries.open(
      pieceIdentifier,
      this.gameContext,
    );
    const listed = this.listSecretDoorsBorderingSpaceQuery.execute(
      spaceIdentifier,
    );
    const searchable = listed.filter((door) => doors.canSearch(door));
    const waiting = searchable.length > 0;
    return waiting;
  }
}
