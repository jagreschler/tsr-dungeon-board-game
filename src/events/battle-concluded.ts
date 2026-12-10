export const EVENT_BATTLE_CONCLUDED = "BattleConcluded";

export class BattleConcluded extends Event {
  static readonly eventName = EVENT_BATTLE_CONCLUDED;

  constructor() {
    super(BattleConcluded.eventName);
  }
}
