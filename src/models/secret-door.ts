export type SecretDoor = {
  readonly fromSpaceIdentifier: string;
  readonly toSpaceIdentifier: string;
};

export function includesDoor(
  doors: readonly SecretDoor[],
  door: SecretDoor,
): boolean {
  return doors.some((found) => {
    return sameDoor(found, door);
  });
}

function sameDoor(left: SecretDoor, right: SecretDoor): boolean {
  const sameDirection =
    left.fromSpaceIdentifier === right.fromSpaceIdentifier &&
    left.toSpaceIdentifier === right.toSpaceIdentifier;
  const reverseDirection =
    left.fromSpaceIdentifier === right.toSpaceIdentifier &&
    left.toSpaceIdentifier === right.fromSpaceIdentifier;
  return sameDirection || reverseDirection;
}
