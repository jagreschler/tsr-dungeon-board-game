import type { Board } from "../board/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { Piece } from "../pieces/piece.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { listHeroStepCounts } from "./list-hero-step-counts.ts";
import { ListSecretDoorsBorderingSpace } from "./list-secret-doors-bordering-space.ts";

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
  const stepCounts = listHeroStepCounts({
    board: input.board,
    spaceIdentifier: input.piece.spaceIdentifier,
    secretDoors: input.secretDoors,
    clearedRooms: input.clearedRooms,
    turnHasEnded: input.turnHasEnded,
  });
  const spacesHeroCanMoveTo = new Set(stepCounts.keys());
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
