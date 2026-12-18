import { ForgetSecretDoors } from "../commands/forget-secret-doors.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { listen } from "../events/listen.ts";

export class ForgetSecretDoorsListener {
  private readonly forgetSecretDoorsCommand: ForgetSecretDoors;

  constructor(gameContext: GameContext) {
    this.forgetSecretDoorsCommand = new ForgetSecretDoors(gameContext);
  }

  listenForHeroKilled(eventBus: EventBus, playerIdentifier: string): void {
    listen(eventBus, HeroKilled, () => {
      this.forgetSecretDoorsCommand.call(playerIdentifier);
    });
  }
}
