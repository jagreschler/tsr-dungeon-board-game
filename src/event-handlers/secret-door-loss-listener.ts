import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";

export class SecretDoorLossListener {
  constructor(
    private readonly secretDoors: SecretDoorDiscoveries,
    private readonly events: EventTarget,
  ) {}

  listenForHeroKilled(): void {
    listen(this.events, HeroKilled, () => {
      this.secretDoors.forget();
    });
  }
}
