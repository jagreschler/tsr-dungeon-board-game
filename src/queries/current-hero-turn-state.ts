import type { Board } from "../board/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { Piece } from "../pieces/piece.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { ListSecretDoorsBorderingSpace } from "./list-secret-doors-bordering-space.ts";
import { listSpacesAHeroCanMoveTo } from "./list-spaces-a-hero-can-move-to.ts";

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
  const spacesHeroCanMoveTo = input.turnHasEnded
    ? new Set<string>()
    : listSpacesAHeroCanMoveTo(
        input.board,
        input.piece.spaceIdentifier,
        input.secretDoors.usable(),
        [],
        input.clearedRooms.spaceIdentifiers(),
      );
  const listSecretDoorsBorderingSpaceQuery = new ListSecretDoorsBorderingSpace(
    input.gameContext,
  );
  const bordering = listSecretDoorsBorderingSpaceQuery.execute(
    input.piece.spaceIdentifier,
  );
  const secretDoorsToSearch = bordering.filter((door) =>
    input.secretDoors.canSearch(door),
  );
  const heroTurnState: HeroTurnState = {
    piece: input.piece,
    spacesHeroCanMoveTo,
    playerIdentifier: input.piece.identifier,
    secretDoorsToSearch,
    foundSecretDoors: input.secretDoors.known(),
    turnHasEnded: input.turnHasEnded,
  };
  return heroTurnState;
}
