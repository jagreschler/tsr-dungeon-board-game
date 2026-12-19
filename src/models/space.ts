import type { Level } from "./level.ts";
import type { SpaceKind } from "./space-kind.ts";

export type SpaceFields = {
  identifier: string;
  isStart: boolean;
  isSafe: boolean;
  printedName?: string;
};

export type RoomSpace = SpaceFields & {
  kind: "room";
  level: Level;
};

export type LevelFreeKind = Exclude<SpaceKind, "room">;

export type LevelFreeSpace = {
  [Kind in LevelFreeKind]: SpaceFields & { kind: Kind };
}[LevelFreeKind];

export type Space = RoomSpace | LevelFreeSpace;
