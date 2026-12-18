import { SendHeroToStart } from "../commands/send-hero-to-start.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { listen } from "../events/listen.ts";

export class SendHeroToStartListener {
  private readonly sendHeroToStartCommand: SendHeroToStart;

  constructor(gameContext: GameContext) {
    this.sendHeroToStartCommand = new SendHeroToStart(gameContext);
  }

  listenForHeroDefeatEvents(
    eventBus: EventBus,
    events: EventTarget,
    pieceIdentifier: string,
  ): void {
    listen(eventBus, HeroKilled, () => {
      this.sendHeroToStartCommand.call(pieceIdentifier, events);
    });
    listen(eventBus, HeroSeriouslyWounded, () => {
      this.sendHeroToStartCommand.call(pieceIdentifier, events);
    });
  }
}
