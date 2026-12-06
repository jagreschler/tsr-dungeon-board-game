export const EVENT_HERO_LIGHTLY_WOUNDED = "HeroLightlyWounded";

export class HeroLightlyWounded extends Event {
  static readonly eventName = EVENT_HERO_LIGHTLY_WOUNDED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
  ) {
    super(HeroLightlyWounded.eventName);
  }
}
