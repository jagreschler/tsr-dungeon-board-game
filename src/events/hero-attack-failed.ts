export const EVENT_HERO_ATTACK_FAILED = "HeroAttackFailed";

export class HeroAttackFailed extends Event {
  static readonly eventName = EVENT_HERO_ATTACK_FAILED;

  constructor(
    readonly monsterName: string,
    readonly spaceIdentifier: string,
    readonly total: number,
    readonly numberToBeat: number,
  ) {
    super(HeroAttackFailed.eventName);
  }
}
