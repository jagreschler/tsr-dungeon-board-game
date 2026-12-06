export const EVENT_HERO_KILLED = "HeroKilled";

export class HeroKilled extends Event {
  static readonly eventName = EVENT_HERO_KILLED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
  ) {
    super(HeroKilled.eventName);
  }
}
