import type { GameContext } from "../contexts/game-context.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import { ListAdjacentSecretDoors } from "../queries/list-adjacent-secret-doors.ts";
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
    const query = this.listAdjacentSecretDoorsQuery();
    const adjacentDoors = query.call(spaceIdentifier);
    if (adjacentDoors.length === 0) { return; }
    const found = this.gameContext.secretDoorsFound;
    const turn = this.gameContext.turn;
    const doors = SecretDoorDiscoveries.open(pieceIdentifier, found);
    let searchableCount = 0;
    for (const door of adjacentDoors) {
      const searchable = doors.canSearch(door, turn);
      if (searchable === true) {
        searchableCount = searchableCount + 1;
      }
    }
    if (searchableCount === 0) { return; }
    const endTurn = this.endTurnCommand();
    endTurn.call();
  }

  private listAdjacentSecretDoorsQuery(): ListAdjacentSecretDoors {
    return new ListAdjacentSecretDoors(this.gameContext);
  }

  private endTurnCommand(): EndTurn {
    return new EndTurn(this.gameContext);
  }
}
