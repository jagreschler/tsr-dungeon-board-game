export const EVENT_HERO_FREED = "HeroFreed";

export class HeroFreed extends Event {
  static readonly eventName = EVENT_HERO_FREED;

  constructor(readonly spaceIdentifier: string) {
    super(HeroFreed.eventName);
  }
}
