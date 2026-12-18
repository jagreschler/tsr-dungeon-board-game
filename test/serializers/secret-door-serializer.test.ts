import { describe, expect, it } from "vitest";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { SecretDoorSerializer } from "../../src/serializers/secret-door-serializer.ts";

function door(fromSpaceIdentifier: string, toSpaceIdentifier: string): SecretDoor {
  const secretDoor: SecretDoor = {
    fromSpaceIdentifier,
    toSpaceIdentifier,
  };
  return secretDoor;
}

describe("SecretDoorSerializer", () => {
  it("uses the same key for both directions of a door", () => {
    const secretDoorSerializer = new SecretDoorSerializer();
    const forward = secretDoorSerializer.serialize(door("hall", "room"));
    const reverse = secretDoorSerializer.serialize(door("room", "hall"));

    expect(forward).toBe("hall|room");
    expect(reverse).toBe(forward);
  });

  it("reads a saved key back into a door", () => {
    const secretDoorSerializer = new SecretDoorSerializer();
    const saved = secretDoorSerializer.deserialize("hall|room");

    expect(saved).toEqual(door("hall", "room"));
  });

  it("rejects a key that is not one door", () => {
    const secretDoorSerializer = new SecretDoorSerializer();

    expect(secretDoorSerializer.deserialize("")).toBe(undefined);
    expect(secretDoorSerializer.deserialize("hall")).toBe(undefined);
    expect(secretDoorSerializer.deserialize("|room")).toBe(undefined);
    expect(secretDoorSerializer.deserialize("hall|")).toBe(undefined);
    expect(secretDoorSerializer.deserialize("hall|room|extra")).toBe(undefined);
  });
});
