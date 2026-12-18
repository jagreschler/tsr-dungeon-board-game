import type { DungeonSession } from "../dungeon-session.ts";
import { FoundSecretDoorMarks } from "./found-secret-door-marks.ts";
import { SecretDoorSearchPanel } from "./secret-door-search-panel.ts";

export function mountSecretDoorSearch(
  app: HTMLElement,
  session: DungeonSession,
): void {
  const panel = document.createElement("section");
  panel.className = "secret-door-search";
  panel.setAttribute("data-secret-door-search", "true");
  app.append(panel);
  const view = new SecretDoorSearchPanel(panel, session);
  view.listenForSearchEvents();
  const marks = new FoundSecretDoorMarks();
  const gameContext = session.gameContext;
  const eventBus = gameContext.eventBus;
  marks.listenForOverlayDrawn(eventBus);
}
