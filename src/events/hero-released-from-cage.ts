export const EVENT_HERO_RELEASED_FROM_CAGE = "HeroReleasedFromCage";

export class HeroReleasedFromCage extends Event {
  static readonly eventName = EVENT_HERO_RELEASED_FROM_CAGE;

  constructor(readonly spaceIdentifier: string) {
    super(HeroReleasedFromCage.eventName);
  }
}
