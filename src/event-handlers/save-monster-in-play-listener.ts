import { SaveMonsterInPlay } from "../commands/save-monster-in-play.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterCardDrawn } from "../events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../events/monster-card-replayed.ts";
import { MonsterCardReturned } from "../events/monster-card-returned.ts";

export class SaveMonsterInPlayListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForMonsterCardEvents(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterCardDrawn, () => {
      this.runSaveCommand();
    });
    listen(eventBus, MonsterCardReplayed, () => {
      this.runSaveCommand();
    });
    listen(eventBus, MonsterCardReturned, () => {
      this.runSaveCommand();
    });
  }

  private runSaveCommand(): void {
    const saveMonsterInPlayCommand = new SaveMonsterInPlay(this.gameContext);
    saveMonsterInPlayCommand.call();
  }
}
