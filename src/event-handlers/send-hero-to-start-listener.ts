import { SendHeroToStart } from "../commands/send-hero-to-start.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { listen } from "../events/listen.ts";

export class SendHeroToStartListener {
  private readonly sendHeroToStartCommand: SendHeroToStart;

  constructor(gameContext: GameContext) {
    this.sendHeroToStartCommand = new SendHeroToStart(gameContext);
  }

  listenForHeroDefeatEvents(
    events: EventTarget,
    pieceIdentifier: string,
  ): void {
    listen(events, HeroKilled, () => {
      this.sendHeroToStartCommand.execute(pieceIdentifier, events);
    });
    listen(events, HeroSeriouslyWounded, () => {
      this.sendHeroToStartCommand.execute(pieceIdentifier, events);
    });
  }
}
