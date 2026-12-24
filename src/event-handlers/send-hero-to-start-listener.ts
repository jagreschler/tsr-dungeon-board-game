import { SendHeroToStart } from "../commands/send-hero-to-start.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { listen } from "../events/listen.ts";

export class SendHeroToStartListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroDefeatEvents(
    eventBus: EventBus,
    pieceIdentifier: string,
  ): void {
    listen(eventBus, HeroKilled, () => {
      const sendHeroToStartCommand = new SendHeroToStart(this.gameContext);
      sendHeroToStartCommand.call(pieceIdentifier);
    });
    listen(eventBus, HeroSeriouslyWounded, () => {
      const sendHeroToStartCommand = new SendHeroToStart(this.gameContext);
      sendHeroToStartCommand.call(pieceIdentifier);
    });
  }
}
