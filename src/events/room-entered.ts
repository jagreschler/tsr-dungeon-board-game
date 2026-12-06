import type { RoomType } from "../board/room-type.ts";

export const EVENT_ROOM_ENTERED = "RoomEntered";

export type RoomEnteredDetail = {
  roomType: RoomType;
  spaceIdentifier: string;
};

export function roomEnteredDetail(event: Event): RoomEnteredDetail | undefined {
  if ((event instanceof CustomEvent) === false) {
    return undefined;
  }
  const value: unknown = event.detail;
  if (typeof value !== "object") {
    return undefined;
  }
  if (value === null) {
    return undefined;
  }
  if ("roomType" in value === false) {
    return undefined;
  }
  if ("spaceIdentifier" in value === false) {
    return undefined;
  }
  const roomType = readRoomType(value.roomType);
  if (roomType === undefined) {
    return undefined;
  }
  if (typeof value.spaceIdentifier !== "string") {
    return undefined;
  }
  const detail: RoomEnteredDetail = {
    roomType,
    spaceIdentifier: value.spaceIdentifier,
  };
  return detail;
}

function readRoomType(value: unknown): RoomType | undefined {
  if (value === "monster") {
    return "monster";
  }
  if (value === "chamber") {
    return "chamber";
  }
  return undefined;
}
