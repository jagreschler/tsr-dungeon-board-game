import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { listen } from "../events/listen.ts";
import { TurnBegan } from "../events/turn-began.ts";
import {
  readPlayerSecretDoors,
  writePlayerSecretDoors,
  type DoorStore,
} from "./found-secret-door-save.ts";

export class PlayerSecretDoors {
  private readonly usableDoors: SecretDoor[] = [];
  private readonly doorsFoundThisTurn: SecretDoor[] = [];
  private searchedThisTurn = false;

  private constructor(
    private readonly playerIdentifier: string,
    private readonly store: DoorStore | undefined,
  ) {}

  static open(
    playerIdentifier: string,
    options: {
      doorStore?: DoorStore;
      foundSecretDoors?: readonly SecretDoor[];
    } = {},
  ): PlayerSecretDoors {
    const doors = new PlayerSecretDoors(playerIdentifier, options.doorStore);
    const saved =
      options.doorStore === undefined
        ? { usable: [], foundThisTurn: [], searchedThisTurn: false }
        : readPlayerSecretDoors(options.doorStore, playerIdentifier);
    for (const door of saved.usable) {
      doors.rememberUsable(door);
    }
    if (options.foundSecretDoors !== undefined) {
      for (const door of options.foundSecretDoors) {
        doors.rememberUsable(door);
      }
    }
    for (const door of saved.foundThisTurn) {
      doors.rememberForNextTurn(door);
    }
    doors.searchedThisTurn = saved.searchedThisTurn;
    return doors;
  }

  listenForTurnBegan(events: EventTarget): void {
    listen(events, TurnBegan, () => {
      this.promoteFoundDoors();
      this.searchedThisTurn = false;
      this.write();
    });
  }

  usable(): readonly SecretDoor[] {
    return this.usableDoors;
  }

  known(): readonly SecretDoor[] {
    const doors: SecretDoor[] = [];
    for (const door of this.usableDoors) {
      doors.push(door);
    }
    for (const door of this.doorsFoundThisTurn) {
      doors.push(door);
    }
    return doors;
  }

  maySearch(): boolean {
    return this.searchedThisTurn === false;
  }

  hasSearchedThisTurn(): boolean {
    return this.searchedThisTurn;
  }

  recordSearch(outcome: { found: boolean; door: SecretDoor }): void {
    this.searchedThisTurn = true;
    if (outcome.found) {
      this.rememberForNextTurn(outcome.door);
    }
    this.write();
  }

  forget(): void {
    this.usableDoors.length = 0;
    this.doorsFoundThisTurn.length = 0;
    this.write();
  }

  hasFound(door: SecretDoor): boolean {
    if (listHasDoor(this.usableDoors, door)) {
      return true;
    }
    return listHasDoor(this.doorsFoundThisTurn, door);
  }

  private rememberForNextTurn(door: SecretDoor): void {
    if (this.hasFound(door)) {
      return;
    }
    this.doorsFoundThisTurn.push(copyDoor(door));
  }

  private promoteFoundDoors(): void {
    for (const door of this.doorsFoundThisTurn) {
      this.usableDoors.push(door);
    }
    this.doorsFoundThisTurn.length = 0;
  }

  private rememberUsable(door: SecretDoor): void {
    if (listHasDoor(this.usableDoors, door)) {
      return;
    }
    this.usableDoors.push(copyDoor(door));
  }

  private write(): void {
    if (this.store === undefined) {
      return;
    }
    writePlayerSecretDoors(this.store, this.playerIdentifier, {
      usable: copyDoors(this.usableDoors),
      foundThisTurn: copyDoors(this.doorsFoundThisTurn),
      searchedThisTurn: this.searchedThisTurn,
    });
  }
}

function copyDoors(doors: readonly SecretDoor[]): SecretDoor[] {
  const copies: SecretDoor[] = [];
  for (const door of doors) {
    copies.push(copyDoor(door));
  }
  return copies;
}

function copyDoor(door: SecretDoor): SecretDoor {
  return {
    fromSpaceIdentifier: door.fromSpaceIdentifier,
    toSpaceIdentifier: door.toSpaceIdentifier,
  };
}

function listHasDoor(doors: readonly SecretDoor[], door: SecretDoor): boolean {
  return doors.some((found) => {
    return sameDoor(found, door);
  });
}

function sameDoor(left: SecretDoor, right: SecretDoor): boolean {
  const sameDirection =
    left.fromSpaceIdentifier === right.fromSpaceIdentifier &&
    left.toSpaceIdentifier === right.toSpaceIdentifier;
  const reverseDirection =
    left.fromSpaceIdentifier === right.toSpaceIdentifier &&
    left.toSpaceIdentifier === right.fromSpaceIdentifier;
  return sameDirection || reverseDirection;
}
