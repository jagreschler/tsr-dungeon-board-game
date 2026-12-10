import {
  copyDoor,
  listHasDoor,
  secretDoorIdentifier,
} from "./secret-door-list.ts";
import type { SecretDoor } from "./secret-door.ts";
import type { SecretDoorsFound } from "./secret-doors-found.ts";

export type SecretDoorTurnSnapshot = {
  playerIdentifier: string;
  alreadySearched: boolean;
  unopenedDoorIdentifiers: string[];
};

export class SecretDoorDiscoveries {
  private readonly doorsFoundThisTurn: SecretDoor[] = [];
  private searchedThisTurn = false;

  private constructor(
    private readonly playerIdentifier: string,
    private readonly secretDoorsFound: SecretDoorsFound,
  ) {}

  static open(
    playerIdentifier: string,
    secretDoorsFound: SecretDoorsFound,
    foundSecretDoors?: readonly SecretDoor[],
  ): SecretDoorDiscoveries {
    const discoveries = new SecretDoorDiscoveries(
      playerIdentifier,
      secretDoorsFound,
    );
    if (foundSecretDoors !== undefined) {
      for (const door of foundSecretDoors) {
        discoveries.rememberUsable(door);
      }
    }
    return discoveries;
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
  }

  turnSnapshot(): SecretDoorTurnSnapshot {
    const unopenedDoorIdentifiers: string[] = [];
    for (const door of this.doorsFoundThisTurn) {
      unopenedDoorIdentifiers.push(secretDoorIdentifier(door));
    }
    const snapshot: SecretDoorTurnSnapshot = {
      playerIdentifier: this.playerIdentifier,
      alreadySearched: this.searchedThisTurn,
      unopenedDoorIdentifiers,
    };
    return snapshot;
  }

  restoreTurn(
    alreadySearched: boolean,
    unopenedDoorIdentifiers: readonly string[],
  ): void {
    this.searchedThisTurn = alreadySearched;
    this.doorsFoundThisTurn.length = 0;
    for (const door of this.foundDoors()) {
      const identifier = secretDoorIdentifier(door);
      if (unopenedDoorIdentifiers.includes(identifier) === true) {
        this.doorsFoundThisTurn.push(copyDoor(door));
      }
    }
  }

  clearTurn(): void {
    this.doorsFoundThisTurn.length = 0;
    this.searchedThisTurn = false;
  }

  private hasFound(door: SecretDoor): boolean {
    return this.secretDoorsFound.hasFound(this.playerIdentifier, door);
  }

  private rememberForNextTurn(door: SecretDoor): void {
    const alreadyOpen = listHasDoor(this.usable(), door);
    this.secretDoorsFound.recordFound(this.playerIdentifier, door);
    if (alreadyOpen === true) {
      return;
    }
    if (listHasDoor(this.doorsFoundThisTurn, door) === true) {
      return;
    }
    this.doorsFoundThisTurn.push(copyDoor(door));
  }

  private rememberUsable(door: SecretDoor): void {
    this.secretDoorsFound.recordFound(this.playerIdentifier, door);
  }

  private foundDoors(): readonly SecretDoor[] {
    return this.secretDoorsFound.doorsFoundBy(this.playerIdentifier);
  }
}
