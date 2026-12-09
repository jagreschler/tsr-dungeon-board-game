import type { GameContext } from "../contexts/game-context.ts";
import { PlayChanged } from "../events/play-changed.ts";
import { SpaceLeft } from "../events/space-left.ts";
import { FindPieceLocation } from "../queries/find-piece-location.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class MoveHero {
  private readonly findPieceLocationQuery: FindPieceLocation;
  private readonly changePieceLocationCommand: ChangePieceLocation;

  constructor(gameContext: GameContext) {
    this.findPieceLocationQuery = new FindPieceLocation(gameContext);
    this.changePieceLocationCommand = new ChangePieceLocation(gameContext);
  }

  execute(
    pieceIdentifier: string,
    spaceIdentifier: string,
    events: EventTarget,
  ): void {
    const previousSpaceIdentifier =
      this.findPieceLocationQuery.execute(pieceIdentifier);
    this.changePieceLocationCommand.execute(pieceIdentifier, spaceIdentifier);
    if (previousSpaceIdentifier !== undefined) {
      const left = new SpaceLeft(previousSpaceIdentifier, "monsterAttack");
      events.dispatchEvent(left);
    }
    events.dispatchEvent(new PlayChanged());
  }
}
