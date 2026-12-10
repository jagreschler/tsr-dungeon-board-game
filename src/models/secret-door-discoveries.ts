import { copyDoor, listHasDoor } from "./secret-door-list.ts";
import type { SecretDoor } from "./secret-door.ts";
import type { SecretDoorsFound } from "./secret-doors-found.ts";
import type { Turn } from "./turn.ts";

export class SecretDoorDiscoveries {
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

  usable(turn: Turn): readonly SecretDoor[] {
    const doors: SecretDoor[] = [];
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    for (const door of this.foundDoors()) {
      if (listHasDoor(foundThisTurn, door) === true) {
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

  maySearch(turn: Turn): boolean {
    if (turn.ended === true) {
      return false;
    }
    return turn.searchedForSecretDoors === false;
  }

  canSearch(door: SecretDoor, turn: Turn): boolean {
    if (this.hasFound(door) === true) {
      return false;
    }
    return this.maySearch(turn);
  }

  recordSearch(
    outcome: { found: boolean; door: SecretDoor },
    turn: Turn,
  ): void {
    turn.searchedForSecretDoors = true;
    if (outcome.found === true) {
      this.rememberForNextTurn(outcome.door, turn);
    }
  }

  private hasFound(door: SecretDoor): boolean {
    return this.secretDoorsFound.hasFound(this.playerIdentifier, door);
  }

  private rememberForNextTurn(door: SecretDoor, turn: Turn): void {
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    const alreadyOpen = listHasDoor(this.usable(turn), door);
    this.secretDoorsFound.recordFound(this.playerIdentifier, door);
    if (alreadyOpen === true) {
      return;
    }
    if (listHasDoor(foundThisTurn, door) === true) {
      return;
    }
    foundThisTurn.push(copyDoor(door));
  }

  private rememberUsable(door: SecretDoor): void {
    this.secretDoorsFound.recordFound(this.playerIdentifier, door);
  }

  private foundDoors(): readonly SecretDoor[] {
    return this.secretDoorsFound.doorsFoundBy(this.playerIdentifier);
  }
}
