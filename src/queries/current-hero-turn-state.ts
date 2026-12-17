import type { Board } from "../board/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { Piece } from "../models/piece.ts";
import type { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { KnownSecretDoors } from "./known-secret-doors.ts";
import { ListAdjacentSecretDoors } from "./list-adjacent-secret-doors.ts";
import { listSpacesAHeroCanMoveTo } from "./list-spaces-a-hero-can-move-to.ts";
import { UsableSecretDoors } from "./usable-secret-doors.ts";

export type HeroTurnState = {
  piece: Piece;
  spacesHeroCanMoveTo: ReadonlySet<string>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

export function currentHeroTurnState(input: {
  board: Board;
  piece: Piece;
  secretDoors: SecretDoorDiscoveries;
  clearedRooms: ClearedRooms;
  turnHasEnded: boolean;
  gameContext: GameContext;
}): HeroTurnState {
  const gameContext = input.gameContext;
  const turn = gameContext.turn;
  let spacesHeroCanMoveTo = new Set<string>();
  if (input.turnHasEnded === false) {
    const usableSecretDoorsQuery = new UsableSecretDoors(gameContext);
    const openDoors = usableSecretDoorsQuery.call(input.piece.identifier);
    spacesHeroCanMoveTo = listSpacesAHeroCanMoveTo(
      input.board,
      input.piece.spaceIdentifier,
      openDoors,
      [],
      input.clearedRooms.spaceIdentifiers(),
    );
  }
  const listAdjacentSecretDoorsQuery = new ListAdjacentSecretDoors(
    gameContext,
  );
  const bordering = listAdjacentSecretDoorsQuery.call(
    input.piece.spaceIdentifier,
  );
  const secretDoorsToSearch = bordering.filter((door) =>
    input.secretDoors.canSearch(door, turn),
  );
  const knownSecretDoorsQuery = new KnownSecretDoors(gameContext);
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
