import type { CharacterClass } from "../models/character-class.ts";

export const EVENT_GAME_WON = "GameWon";

export class GameWon extends Event {
  static readonly eventName = EVENT_GAME_WON;

  constructor(
    readonly characterClass: CharacterClass,
    readonly goldTotal: number,
  ) {
    super(GameWon.eventName);
  }
}
