import { EndTurn } from "../commands/end-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";
import { SpaceBordersSecretDoor } from "../queries/space-borders-secret-door.ts";

export class StopAtUnfoundSecretDoor {
  private readonly spaceBordersSecretDoorQuery: SpaceBordersSecretDoor;
  private readonly endTurnCommand: EndTurn;

  constructor(gameContext: GameContext) {
    this.spaceBordersSecretDoorQuery = new SpaceBordersSecretDoor(
      gameContext,
    );
    this.endTurnCommand = new EndTurn(gameContext);
  }

  listenForHeroMoved(events: EventTarget): void {
    listen(events, HeroMoved, (event) => {
      if (event.cause !== "step") {
        return;
      }
      const beside = this.spaceBordersSecretDoorQuery.execute(
        event.pieceIdentifier,
        event.spaceIdentifier,
      );
      if (beside === false) {
        return;
      }
      this.endTurnCommand.execute();
    });
  }
}
