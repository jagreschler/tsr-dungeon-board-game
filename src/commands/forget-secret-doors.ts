import type { GameContext } from "../contexts/game-context.ts";
import {
  readSecretDoorTurnRecordFromStore,
  writeSecretDoorTurnRecordToStore,
  type StoredSecretDoorTurnRecord,
} from "../repositories/secret-door-turn-record-repository.ts";

export class ForgetSecretDoors {
  constructor(private readonly gameContext: GameContext) {}

  execute(playerIdentifier: string): void {
    const found = this.gameContext.secretDoorsFound;
    found.forget(playerIdentifier);
    this.clearTurnRecord(playerIdentifier);
  }

  private clearTurnRecord(playerIdentifier: string): void {
    const doorStore = this.gameContext.doorStore;
    const stored = readSecretDoorTurnRecordFromStore(
      doorStore,
      playerIdentifier,
    );
    const turnRecord: StoredSecretDoorTurnRecord = {
      alreadySearched: stored.alreadySearched,
      unopenedDoorIdentifiers: [],
    };
    writeSecretDoorTurnRecordToStore(doorStore, playerIdentifier, turnRecord);
  }
}
