import { describe, expect, it } from "vitest";
import { buildBoard } from "../../src/factories/board-factory.ts";
import { createConnection } from "../../src/factories/connection-factory.ts";
import { createRoom, createSpace } from "../../src/factories/space-factory.ts";
import { everySecretDoor } from "../../src/debug-tools/every-secret-door.ts";

describe("every secret door", () => {
  it("returns one entry per secret door connection", () => {
    const board = buildBoard(
      [
        createSpace("hall", "corridor"),
        createSpace("nook", "corridor"),
        createRoom("room", 1),
      ],
      [
        createConnection("hall", "nook", "secretDoor"),
        createConnection("hall", "room", "door"),
      ],
    );

    expect(everySecretDoor(board)).toEqual([
      {
        fromSpaceIdentifier: "hall",
        toSpaceIdentifier: "nook",
      },
      {
        fromSpaceIdentifier: "nook",
        toSpaceIdentifier: "hall",
      },
    ]);
  });
});
