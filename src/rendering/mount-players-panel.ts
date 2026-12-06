import type { DungeonSession } from "../dungeon-session.ts";
import { PlayersPanel } from "./players-panel.ts";

export function mountPlayersPanel(
  host: HTMLElement,
  session: DungeonSession,
): void {
  const panel = new PlayersPanel(host, session);
  panel.show();
}
