import type { GameContext } from "../contexts/game-context.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { SpaceBordersSecretDoor } from "../queries/space-borders-secret-door.ts";
import { EndTurn } from "./end-turn.ts";

export class StopAtSecretDoor {
  private readonly spaceBordersSecretDoorQuery: SpaceBordersSecretDoor;
  private readonly endTurnCommand: EndTurn;

  constructor(gameContext: GameContext) {
    this.spaceBordersSecretDoorQuery = new SpaceBordersSecretDoor(
      gameContext,
    );
    this.endTurnCommand = new EndTurn(gameContext);
  }

  call(
    pieceIdentifier: string,
    spaceIdentifier: string,
    cause: HeroMovedCause,
  ): void {
    if (cause !== "step") {
      return;
    }
    const beside = this.spaceBordersSecretDoorQuery.call(
      pieceIdentifier,
      spaceIdentifier,
    );
    if (beside === false) {
      return;
    }
    this.endTurnCommand.call();
  }
}
