import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorFound } from "../events/secret-door-found.ts";
import { SecretDoorSearchFailed } from "../events/secret-door-search-failed.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Die } from "../models/die.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { CanSearchSecretDoorQuery } from "../queries/can-search-secret-door-query.ts";
import { AdjacentSecretDoorsQuery } from "../queries/adjacent-secret-doors-query.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";
import { EndTurn } from "./end-turn.ts";
import { SaveSecretDoorSearch } from "./save-secret-door-search.ts";

export type SecretDoorSearchResult = {
  roll: number;
  found: boolean;
  door: SecretDoor;
};

export class SearchSecretDoor {
  private readonly gameContext: GameContext;
  private listAdjacentSecretDoorsQueryCache: AdjacentSecretDoorsQuery | undefined;
  private canSearchSecretDoorQueryCache: CanSearchSecretDoorQuery | undefined;
  private saveSecretDoorSearchCommandCache: SaveSecretDoorSearch | undefined;
  private endTurnCommandCache: EndTurn | undefined;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(search: {
    characterClass: CharacterClass;
    die: Die;
    pieceIdentifier: string;
    spaceIdentifier: string;
    door: SecretDoor;
  }): SecretDoorSearchResult | undefined {
    const listAdjacentSecretDoorsQuery = this.listAdjacentSecretDoorsQuery();
    const bordering = listAdjacentSecretDoorsQuery.call(search.spaceIdentifier);
    const match = this.matchingDoor(
      bordering,
      search.door,
      search.pieceIdentifier,
    );
    if (match === undefined) {
      return undefined;
    }

    const roll = search.die.roll();
    const found = this.rollFindsDoor(search.characterClass, roll);
    const saveSecretDoorSearchCommand = this.saveSecretDoorSearchCommand();
    saveSecretDoorSearchCommand.call(search.pieceIdentifier, {
      found,
      door: match,
    });
    const doorStore = this.gameContext.doorStore;
    writeTurnToStore(doorStore, this.gameContext.turn);
    const endTurnCommand = this.endTurnCommand();
    endTurnCommand.call();
    const fromSpaceIdentifier = match.fromSpaceIdentifier;
    const toSpaceIdentifier = match.toSpaceIdentifier;
    let rolled: Event = new SecretDoorSearchFailed(
      search.pieceIdentifier,
      roll,
      fromSpaceIdentifier,
      toSpaceIdentifier,
    );
    if (found === true) {
      rolled = new SecretDoorFound(
        search.pieceIdentifier,
        roll,
        fromSpaceIdentifier,
        toSpaceIdentifier,
      );
    }
    const events = this.gameContext.events;
    events.dispatchEvent(rolled);
    const result: SecretDoorSearchResult = { roll, found, door: match };
    return result;
  }

  private rollFindsDoor(characterClass: CharacterClass, roll: number): boolean {
    if (roll < 1 || roll > 6) {
      return false;
    }
    if (characterClass === "elf") {
      return roll <= 4;
    }
    return roll <= 2;
  }

  private matchingDoor(
    bordering: readonly SecretDoor[],
    door: SecretDoor,
    pieceIdentifier: string,
  ): SecretDoor | undefined {
    for (const candidate of bordering) {
      if (candidate.fromSpaceIdentifier !== door.fromSpaceIdentifier) {
        continue;
      }
      if (candidate.toSpaceIdentifier !== door.toSpaceIdentifier) {
        continue;
      }
      const canSearchSecretDoorQuery = this.canSearchSecretDoorQuery();
      const canSearch = canSearchSecretDoorQuery.call(
        pieceIdentifier,
        candidate,
      );
      if (canSearch === true) {
        return candidate;
      }
    }
    return undefined;
  }

  private listAdjacentSecretDoorsQuery(): AdjacentSecretDoorsQuery {
    if (this.listAdjacentSecretDoorsQueryCache === undefined) {
      this.listAdjacentSecretDoorsQueryCache = new AdjacentSecretDoorsQuery(
        this.gameContext,
      );
    }
    return this.listAdjacentSecretDoorsQueryCache;
  }

  private canSearchSecretDoorQuery(): CanSearchSecretDoorQuery {
    if (this.canSearchSecretDoorQueryCache === undefined) {
      this.canSearchSecretDoorQueryCache = new CanSearchSecretDoorQuery(
        this.gameContext,
      );
    }
    return this.canSearchSecretDoorQueryCache;
  }

  private saveSecretDoorSearchCommand(): SaveSecretDoorSearch {
    if (this.saveSecretDoorSearchCommandCache === undefined) {
      this.saveSecretDoorSearchCommandCache = new SaveSecretDoorSearch(
        this.gameContext,
      );
    }
    return this.saveSecretDoorSearchCommandCache;
  }

  private endTurnCommand(): EndTurn {
    if (this.endTurnCommandCache === undefined) {
      this.endTurnCommandCache = new EndTurn(this.gameContext);
    }
    return this.endTurnCommandCache;
  }
}
