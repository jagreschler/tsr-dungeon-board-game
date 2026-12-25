import { SaveTreasureDecks } from "../commands/save-treasure-decks.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { TreasureFound } from "../events/treasure-found.ts";

export class SaveTreasureDecksListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForTreasureFound(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, TreasureFound, () => {
      this.runSaveCommand();
    });
  }

  private runSaveCommand(): void {
    const saveTreasureDecksCommand = new SaveTreasureDecks(this.gameContext);
    saveTreasureDecksCommand.call();
  }
}
