import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import { FairDie, type Die } from "../secret-doors/die.ts";

export function buildGameContextForTest(die: Die = new FairDie()): GameContext {
  const eventBus = new EventBus();
  const gameContext: GameContext = {
    die,
    eventBus,
  };
  return gameContext;
}
