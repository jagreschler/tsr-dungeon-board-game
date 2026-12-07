export const EVENT_HERO_STUNNED = "HeroStunned";

export class HeroStunned extends Event {
  static readonly eventName = EVENT_HERO_STUNNED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
  ) {
    super(HeroStunned.eventName);
  }
}
