import type { Board } from "../board/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { Piece } from "../models/piece.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { KnownSecretDoors } from "../queries/known-secret-doors.ts";
import { ListAdjacentSecretDoors } from "../queries/list-adjacent-secret-doors.ts";
import { SpacesAHeroCanMoveToQuery } from "../queries/spaces-a-hero-can-move-to-query.ts";
import { SearchableSecretDoors } from "../queries/searchable-secret-doors.ts";
import { UsableSecretDoors } from "../queries/usable-secret-doors.ts";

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
  private usableSecretDoorsQueryCache: UsableSecretDoors | undefined;
  private listAdjacentSecretDoorsQueryCache:
    | ListAdjacentSecretDoors
    | undefined;
  private searchableSecretDoorsQueryCache: SearchableSecretDoors | undefined;
  private knownSecretDoorsQueryCache: KnownSecretDoors | undefined;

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

  private usableSecretDoorsQuery(): UsableSecretDoors {
    if (this.usableSecretDoorsQueryCache === undefined) {
      this.usableSecretDoorsQueryCache = new UsableSecretDoors(
        this.gameContext,
      );
    }
    return this.usableSecretDoorsQueryCache;
  }

  private listAdjacentSecretDoorsQuery(): ListAdjacentSecretDoors {
    if (this.listAdjacentSecretDoorsQueryCache === undefined) {
      this.listAdjacentSecretDoorsQueryCache = new ListAdjacentSecretDoors(
        this.gameContext,
      );
    }
    return this.listAdjacentSecretDoorsQueryCache;
  }

  private searchableSecretDoorsQuery(): SearchableSecretDoors {
    if (this.searchableSecretDoorsQueryCache === undefined) {
      this.searchableSecretDoorsQueryCache = new SearchableSecretDoors(
        this.gameContext,
      );
    }
    return this.searchableSecretDoorsQueryCache;
  }

  private knownSecretDoorsQuery(): KnownSecretDoors {
    if (this.knownSecretDoorsQueryCache === undefined) {
      this.knownSecretDoorsQueryCache = new KnownSecretDoors(this.gameContext);
    }
    return this.knownSecretDoorsQueryCache;
  }
}
