import type { EventBus } from "../events/event-bus.ts";
import type { Die } from "../secret-doors/die.ts";

export type GameContext = {
  die: Die;
  eventBus: EventBus;
};
