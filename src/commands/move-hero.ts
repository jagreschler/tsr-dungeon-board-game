import type { GameContext } from "../contexts/game-context.ts";
import { PlayChanged } from "../events/play-changed.ts";
import { SpaceLeft } from "../events/space-left.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionToStore,
} from "../repositories/board-position-repository.ts";

export class MoveHero {
  constructor(private readonly gameContext: GameContext) {}

  execute(
    pieceIdentifier: string,
    spaceIdentifier: string,
    events: EventTarget,
  ): void {
    const positions = readBoardPositionsFromStore(
      this.gameContext.boardPositionStore,
    );
    const previousSpaceIdentifier = positions[pieceIdentifier];
    writeBoardPositionToStore(
      this.gameContext.boardPositionStore,
      pieceIdentifier,
      spaceIdentifier,
    );
    if (
      previousSpaceIdentifier !== undefined &&
      previousSpaceIdentifier !== ""
    ) {
      const left = new SpaceLeft(previousSpaceIdentifier, "monsterAttack");
      events.dispatchEvent(left);
    }
    events.dispatchEvent(new PlayChanged());
  }
}
