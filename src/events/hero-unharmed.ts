export const EVENT_HERO_UNHARMED = "HeroUnharmed";

export class HeroUnharmed extends Event {
  static readonly eventName = EVENT_HERO_UNHARMED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly heroTotal: number,
    readonly total: number,
  ) {
    super(HeroUnharmed.eventName);
  }
}
