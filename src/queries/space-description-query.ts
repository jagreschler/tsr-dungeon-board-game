import type { Space } from "../models/space.ts";
import type { SpaceKind } from "../models/space-kind.ts";

const KIND_LABEL: Record<SpaceKind, string> = {
  room: "Room",
  chamber: "Chamber",
  corridor: "Corridor",
  mainStaircase: "Main Staircase",
};

export class SpaceDescriptionQuery {
  call(space: Space): string {
    if (space.kind === "room") {
      const room = roomNameAndColor(space.identifier);
      if (room !== undefined) {
        return `Room ${room.roomNumber}, ${room.colorName}, level ${space.level}`;
      }

      const fallback = nameFromKindAndIdentifier(space);
      return `${fallback}, level ${space.level}`;
    }

    if (space.printedName !== undefined) {
      return space.printedName;
    }
    return nameFromKindAndIdentifier(space);
  }
}

function roomNameAndColor(
  identifier: string,
): { roomNumber: string; colorName: string } | undefined {
  const parts = identifier.split("-");
  if (parts[0] !== "room") {
    return undefined;
  }
  if (parts[1] !== "level") {
    return undefined;
  }

  const colorName = parts[3];
  const roomNumber = parts[4];
  if (colorName === undefined) {
    return undefined;
  }
  if (colorName.length === 0) {
    return undefined;
  }
  if (roomNumber === undefined) {
    return undefined;
  }
  if (roomNumber.length === 0) {
    return undefined;
  }

  return { roomNumber, colorName };
}

function nameFromKindAndIdentifier(space: Space): string {
  const kindLabel = KIND_LABEL[space.kind];
  const kebab = kebabFromKind(space.kind);

  if (space.identifier === kebab) {
    return kindLabel;
  }

  const prefix = `${kebab}-`;
  if (space.identifier.startsWith(prefix)) {
    const rest = space.identifier.slice(prefix.length);
    return `${kindLabel} ${readableRest(rest)}`;
  }

  return readableRest(space.identifier);
}

function kebabFromKind(kind: SpaceKind): string {
  if (kind === "mainStaircase") {
    return "main-staircase";
  }

  return kind;
}

function readableRest(rest: string): string {
  const parts = rest.split("-");
  const hasLetter = parts.some((part) => /[a-zA-Z]/.test(part));
  if (hasLetter === false) {
    return rest;
  }

  return parts.map(titleCase).join(" ");
}

function titleCase(part: string): string {
  return part.slice(0, 1).toUpperCase() + part.slice(1);
}
