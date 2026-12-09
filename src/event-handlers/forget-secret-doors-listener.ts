import { ForgetSecretDoors } from "../commands/forget-secret-doors.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { listen } from "../events/listen.ts";

export class ForgetSecretDoorsListener {
  private readonly forgetSecretDoorsCommand: ForgetSecretDoors;

  constructor(gameContext: GameContext) {
    this.forgetSecretDoorsCommand = new ForgetSecretDoors(gameContext);
  }

  listenForHeroKilled(events: EventTarget, playerIdentifier: string): void {
    listen(events, HeroKilled, () => {
      this.forgetSecretDoorsCommand.execute(playerIdentifier);
    });
  }
}
