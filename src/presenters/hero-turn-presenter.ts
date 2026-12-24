import type { Board } from "../models/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { ClearedRooms } from "../repositories/cleared-rooms.ts";
import type { Piece } from "../models/piece.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { KnownSecretDoorsQuery } from "../queries/known-secret-doors-query.ts";
import { AdjacentSecretDoorsQuery } from "../queries/adjacent-secret-doors-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../queries/spaces-a-hero-can-move-to-query.ts";
import { SearchableSecretDoorsQuery } from "../queries/searchable-secret-doors-query.ts";
import { UsableSecretDoorsQuery } from "../queries/usable-secret-doors-query.ts";

export type HeroTurnState = {
  piece: Piece;
  spacesHeroCanMoveTo: ReadonlySet<string>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

export class HeroTurnPresenter {
  private readonly gameContext: GameContext;
  private usableSecretDoorsQueryCache: UsableSecretDoorsQuery | undefined;
  private listAdjacentSecretDoorsQueryCache:
    | AdjacentSecretDoorsQuery
    | undefined;
  private searchableSecretDoorsQueryCache: SearchableSecretDoorsQuery | undefined;
  private knownSecretDoorsQueryCache: KnownSecretDoorsQuery | undefined;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(input: {
    board: Board;
    piece: Piece;
    clearedRooms: ClearedRooms;
    turnHasEnded: boolean;
  }): HeroTurnState {
    let spacesHeroCanMoveTo = new Set<string>();
    if (input.turnHasEnded === false) {
      const usableSecretDoorsQuery = this.usableSecretDoorsQuery();
      const openDoors = usableSecretDoorsQuery.call(input.piece.identifier);
      const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(
        input.board,
      );
      const stepCounts = spacesAHeroCanMoveToQuery.call(
        input.piece.spaceIdentifier,
        openDoors,
        [],
        input.clearedRooms.spaceIdentifiers(),
      );
      spacesHeroCanMoveTo = new Set(stepCounts.keys());
    }
    const listAdjacentSecretDoorsQuery = this.listAdjacentSecretDoorsQuery();
    const bordering = listAdjacentSecretDoorsQuery.call(
      input.piece.spaceIdentifier,
    );
    const searchableSecretDoorsQuery = this.searchableSecretDoorsQuery();
    const secretDoorsToSearch = searchableSecretDoorsQuery.call(
      input.piece.identifier,
      bordering,
    );
    const knownSecretDoorsQuery = this.knownSecretDoorsQuery();
    const knownDoors = knownSecretDoorsQuery.call(input.piece.identifier);
    const heroTurnState: HeroTurnState = {
      piece: input.piece,
      spacesHeroCanMoveTo,
      playerIdentifier: input.piece.identifier,
      secretDoorsToSearch,
      foundSecretDoors: knownDoors,
      turnHasEnded: input.turnHasEnded,
    };
    return heroTurnState;
  }

  private usableSecretDoorsQuery(): UsableSecretDoorsQuery {
    if (this.usableSecretDoorsQueryCache === undefined) {
      this.usableSecretDoorsQueryCache = new UsableSecretDoorsQuery(
        this.gameContext,
      );
    }
    return this.usableSecretDoorsQueryCache;
  }

  private listAdjacentSecretDoorsQuery(): AdjacentSecretDoorsQuery {
    if (this.listAdjacentSecretDoorsQueryCache === undefined) {
      this.listAdjacentSecretDoorsQueryCache = new AdjacentSecretDoorsQuery(
        this.gameContext,
      );
    }
    return this.listAdjacentSecretDoorsQueryCache;
  }

  private searchableSecretDoorsQuery(): SearchableSecretDoorsQuery {
    if (this.searchableSecretDoorsQueryCache === undefined) {
      this.searchableSecretDoorsQueryCache = new SearchableSecretDoorsQuery(
        this.gameContext,
      );
    }
    return this.searchableSecretDoorsQueryCache;
  }

  private knownSecretDoorsQuery(): KnownSecretDoorsQuery {
    if (this.knownSecretDoorsQueryCache === undefined) {
      this.knownSecretDoorsQueryCache = new KnownSecretDoorsQuery(this.gameContext);
    }
    return this.knownSecretDoorsQueryCache;
  }
}
