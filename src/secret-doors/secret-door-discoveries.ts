import { listen } from "../events/listen.ts";
import { TurnBegan } from "../events/turn-began.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import {
  readDiscoveredDoorsFromStore,
  writeDiscoveredDoorsToStore,
} from "./secret-door-discoverers.ts";
import { copyDoor, listHasDoor } from "./secret-door-list.ts";

export class SecretDoorDiscoveries {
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
  ): SecretDoorDiscoveries {
    const discoveries = new SecretDoorDiscoveries(
      playerIdentifier,
      options.doorStore,
    );
    if (options.doorStore !== undefined) {
      discoveries.load(options.doorStore, playerIdentifier);
    }
    if (options.foundSecretDoors !== undefined) {
      for (const door of options.foundSecretDoors) {
        discoveries.rememberUsable(door);
      }
    }
    return discoveries;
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

  private load(store: DoorStore, playerIdentifier: string): void {
    const discovered = readDiscoveredDoorsFromStore(store, playerIdentifier);
    for (const door of discovered.usable) {
      this.rememberUsable(door);
    }
    for (const door of discovered.unopened) {
      this.rememberForNextTurn(door);
    }
    this.searchedThisTurn = discovered.alreadySearched;
  }

  private write(): void {
    if (this.store === undefined) {
      return;
    }
    writeDiscoveredDoorsToStore(
      this.store,
      this.playerIdentifier,
      this.known(),
      this.doorsFoundThisTurn,
      this.searchedThisTurn,
    );
  }
}
