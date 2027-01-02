import type { DungeonSession } from "../dungeon-session.ts";
import { GameWon } from "../events/game-won.ts";
import { listen } from "../events/listen.ts";
import { labelForCharacterClass } from "./character-class-label.ts";

export function mountWinOverlay(
  host: HTMLElement,
  session: DungeonSession,
): void {
  const eventBus = session.gameContext.eventBus;
  listen(eventBus, GameWon, (event) => {
    showWinOverlay(host, event);
  });
}

function showWinOverlay(host: HTMLElement, event: GameWon): void {
  if (host.querySelector("[data-win-overlay]") !== null) {
    return;
  }
  const overlay = document.createElement("div");
  overlay.className = "card-overlay";
  overlay.setAttribute("data-win-overlay", "true");
  const message = document.createElement("p");
  message.className = "win-overlay-message";
  const classLabel = labelForCharacterClass(event.characterClass);
  message.textContent = `${classLabel} wins with ${event.goldTotal} gold!`;
  overlay.append(message);
  host.append(overlay);
}
