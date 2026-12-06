export const EVENT_HERO_SERIOUSLY_WOUNDED = "HeroSeriouslyWounded";

export class HeroSeriouslyWounded extends Event {
  static readonly eventName = EVENT_HERO_SERIOUSLY_WOUNDED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
  ) {
    super(HeroSeriouslyWounded.eventName);
  }
}
