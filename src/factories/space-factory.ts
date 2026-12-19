import type { Level } from "../models/level.ts";
import type {
  LevelFreeKind,
  RoomSpace,
  SpaceFields,
} from "../models/space.ts";

type SpaceExtras = Partial<
  Pick<SpaceFields, "isStart" | "isSafe" | "printedName">
>;

function spaceFields(identifier: string, extras: SpaceExtras): SpaceFields {
  return {
    identifier,
    isStart: extras.isStart === undefined ? false : extras.isStart,
    isSafe: extras.isSafe === undefined ? false : extras.isSafe,
    printedName: extras.printedName,
  };
}

export function createRoom(
  identifier: string,
  level: Level,
  extras: SpaceExtras = {},
): RoomSpace {
  return {
    ...spaceFields(identifier, extras),
    kind: "room",
    level,
  };
}

export function createSpace<Kind extends LevelFreeKind>(
  identifier: string,
  kind: Kind,
  extras: SpaceExtras = {},
): SpaceFields & { kind: Kind } {
  return {
    ...spaceFields(identifier, extras),
    kind,
  };
}
