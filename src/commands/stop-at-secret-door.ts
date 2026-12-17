import type { GameContext } from "../contexts/game-context.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { SpaceBordersSecretDoor } from "../queries/space-borders-secret-door.ts";
import { EndTurn } from "./end-turn.ts";

export class StopAtSecretDoor {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    spaceIdentifier: string,
    cause: HeroMovedCause,
  ): void {
    if (cause !== "step") { return; }
    const query = this.spaceBordersSecretDoorQuery();
    const beside = query.call(pieceIdentifier, spaceIdentifier);
    if (beside === false) { return; }
    const endTurn = this.endTurnCommand();
    endTurn.call();
  }

  private spaceBordersSecretDoorQuery(): SpaceBordersSecretDoor {
    return new SpaceBordersSecretDoor(this.gameContext);
  }

  private endTurnCommand(): EndTurn {
    return new EndTurn(this.gameContext);
  }
}
