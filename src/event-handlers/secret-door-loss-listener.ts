import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import type { PlayerSecretDoorRecord } from "../secret-doors/player-secret-door-record.ts";

export class SecretDoorLossListener {
  constructor(
    private readonly secretDoors: PlayerSecretDoorRecord,
    private readonly events: EventTarget,
  ) {}

  listenForHeroKilled(): void {
    listen(this.events, HeroKilled, () => {
      this.secretDoors.forget();
    });
  }
}
