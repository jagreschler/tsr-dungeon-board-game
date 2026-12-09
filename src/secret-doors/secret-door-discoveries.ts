import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { TurnBegan } from "../events/turn-began.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import {
  readSecretDoorTurnRecordFromStore,
  writeSecretDoorTurnRecordToStore,
  type StoredSecretDoorTurnRecord,
} from "../repositories/secret-door-turn-record-repository.ts";
import {
  copyDoor,
  listHasDoor,
  secretDoorIdentifier,
} from "./secret-door-list.ts";

export class SecretDoorDiscoveries {
  private readonly doorsFoundThisTurn: SecretDoor[] = [];
  private searchedThisTurn = false;

  private constructor(
    private readonly playerIdentifier: string,
    private readonly gameContext: GameContext,
  ) {}

  static open(
    playerIdentifier: string,
    gameContext: GameContext,
    foundSecretDoors?: readonly SecretDoor[],
  ): SecretDoorDiscoveries {
    const discoveries = new SecretDoorDiscoveries(playerIdentifier, gameContext);
    discoveries.load();
    if (foundSecretDoors !== undefined) {
      for (const door of foundSecretDoors) {
        discoveries.rememberUsable(door);
      }
    }
    return discoveries;
  }

  listenForTurnBegan(events: EventTarget): void {
    listen(events, TurnBegan, () => {
      this.doorsFoundThisTurn.length = 0;
      this.searchedThisTurn = false;
      this.writeTurn();
    });
  }

  usable(): readonly SecretDoor[] {
    const doors: SecretDoor[] = [];
    for (const door of this.foundDoors()) {
      if (listHasDoor(this.doorsFoundThisTurn, door) === true) {
        continue;
      }
      doors.push(door);
    }
    return doors;
  }

  known(): readonly SecretDoor[] {
    const doors = this.foundDoors();
    return doors;
  }

  maySearch(): boolean {
    return this.searchedThisTurn === false;
  }

  canSearch(door: SecretDoor): boolean {
    if (this.hasFound(door) === true) {
      return false;
    }
    if (this.maySearch() === false) {
      return false;
    }
    return true;
  }

  hasSearchedThisTurn(): boolean {
    return this.searchedThisTurn;
  }

  recordSearch(outcome: { found: boolean; door: SecretDoor }): void {
    this.searchedThisTurn = true;
    if (outcome.found === true) {
      this.rememberForNextTurn(outcome.door);
    }
    this.writeTurn();
  }

  hasFound(door: SecretDoor): boolean {
    const found = this.gameContext.secretDoorsFound;
    return found.hasFound(this.playerIdentifier, door);
  }

  private rememberForNextTurn(door: SecretDoor): void {
    const alreadyOpen = listHasDoor(this.usable(), door);
    const found = this.gameContext.secretDoorsFound;
    found.recordFound(this.playerIdentifier, door);
    if (alreadyOpen === true) {
      return;
    }
    if (listHasDoor(this.doorsFoundThisTurn, door) === true) {
      return;
    }
    this.doorsFoundThisTurn.push(copyDoor(door));
  }

  private rememberUsable(door: SecretDoor): void {
    const found = this.gameContext.secretDoorsFound;
    found.recordFound(this.playerIdentifier, door);
  }

  private foundDoors(): readonly SecretDoor[] {
    const found = this.gameContext.secretDoorsFound;
    const doors = found.doorsFoundBy(this.playerIdentifier);
    return doors;
  }

  private load(): void {
    const turnRecord = readSecretDoorTurnRecordFromStore(
      this.gameContext.doorStore,
      this.playerIdentifier,
    );
    this.searchedThisTurn = turnRecord.alreadySearched;
    for (const door of this.foundDoors()) {
      const identifier = secretDoorIdentifier(door);
      if (turnRecord.unopenedDoorIdentifiers.includes(identifier) === true) {
        this.doorsFoundThisTurn.push(copyDoor(door));
      }
    }
  }

  private writeTurn(): void {
    const unopenedDoorIdentifiers: string[] = [];
    for (const door of this.doorsFoundThisTurn) {
      unopenedDoorIdentifiers.push(secretDoorIdentifier(door));
    }
    const turnRecord: StoredSecretDoorTurnRecord = {
      alreadySearched: this.searchedThisTurn,
      unopenedDoorIdentifiers,
    };
    writeSecretDoorTurnRecordToStore(
      this.gameContext.doorStore,
      this.playerIdentifier,
      turnRecord,
    );
  }
}
