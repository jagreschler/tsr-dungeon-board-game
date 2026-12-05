import type { DungeonSession } from "../dungeon-session.ts";
import type { OverlayDrawnDetail } from "../rendering/overlay-drawn.ts";
import { EVENT_OVERLAY_DRAWN } from "../rendering/overlay-drawn.ts";

export function mountTurnPanel(
  app: HTMLElement,
  session: DungeonSession,
): void {
  const panel = document.createElement("section");
  panel.className = "turn-panel";
  panel.setAttribute("data-turn-panel", "true");
  app.append(panel);
  const view = new TurnPanel(panel, session);
  view.listen();
}

class TurnPanel {
  constructor(
    private readonly panel: HTMLElement,
    private readonly session: DungeonSession,
  ) {}

  listen(): void {
    this.panel.addEventListener("click", (event) => {
      this.onClick(event);
    });
    this.session.addEventListener(EVENT_OVERLAY_DRAWN, (event) => {
      this.onOverlay(event);
    });
  }

  private onOverlay(event: Event): void {
    if ((event instanceof CustomEvent) === false) {
      return;
    }
    const detail = event.detail as OverlayDrawnDetail;
    this.render(detail.turnHasEnded);
  }

  private onClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const nextTurn = target.closest("[data-begin-next-turn]");
    if (nextTurn instanceof Element) {
      this.session.beginNextTurn();
    }
  }

  private render(turnHasEnded: boolean): void {
    if (turnHasEnded === false) {
      this.panel.replaceChildren();
      return;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-begin-next-turn", "true");
    button.textContent = "Next turn";
    this.panel.replaceChildren(button);
  }
}
