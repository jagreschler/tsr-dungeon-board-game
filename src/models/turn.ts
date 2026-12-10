import type { SecretDoor } from "./secret-door.ts";

export class Turn {
  ended = false;
  searchedForSecretDoors = false;
  secretDoorsFoundThisTurn: SecretDoor[] = [];
}
