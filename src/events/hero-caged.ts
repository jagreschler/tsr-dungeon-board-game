export const EVENT_HERO_CAGED = "HeroCaged";

export class HeroCaged extends Event {
  static readonly eventName = EVENT_HERO_CAGED;

  constructor(
    readonly turnsToSkip: number,
    readonly spaceIdentifier: string,
  ) {
    super(HeroCaged.eventName);
  }
}
