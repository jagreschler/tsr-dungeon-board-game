import type { GameContext } from "../contexts/game-context.ts";
import { saveSecretDoorDiscoveries } from "../repositories/secret-door-turn-record-repository.ts";

export class ResetSecretDoorTurn {
  constructor(private readonly gameContext: GameContext) {}

  execute(): void {
    const discoveries = this.gameContext.secretDoorDiscoveries;
    discoveries.clearTurn();
    const doorStore = this.gameContext.doorStore;
    saveSecretDoorDiscoveries(doorStore, discoveries);
  }
}
