import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { unfoundSecretDoorsBeside } from "../secret-doors/secret-door-search.ts";

export class SpaceBordersSecretDoor {
  constructor(private readonly gameContext: GameContext) {}

  execute(pieceIdentifier: string, spaceIdentifier: string): boolean {
    const doors = SecretDoorDiscoveries.open(
      pieceIdentifier,
      this.gameContext,
    );
    const beside = unfoundSecretDoorsBeside(
      this.gameContext.board,
      doors,
      spaceIdentifier,
    );
    const waiting = beside.length > 0;
    return waiting;
  }
}
