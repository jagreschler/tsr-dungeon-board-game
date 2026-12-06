import type { DungeonSession } from "../dungeon-session.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";

export function mountTurnPanel(
  app: HTMLElement,
  session: DungeonSession,
): void {
  const panel = document.createElement("section");
  panel.className = "turn-panel";
  panel.setAttribute("data-turn-panel", "true");
  app.append(panel);
  const view = new TurnPanel(panel, session);
  view.listenForClicksAndOverlayDrawn();
}

class TurnPanel {
  constructor(
    private readonly panel: HTMLElement,
    private readonly session: DungeonSession,
  ) {}

  listenForClicksAndOverlayDrawn(): void {
    this.panel.addEventListener("click", (event) => {
      this.onClick(event);
    });
    listen(this.session, OverlayDrawn, (event) => {
      this.onOverlay(event);
    });
  }

  private onOverlay(event: OverlayDrawn): void {
    this.render(event.turnHasEnded);
  }

  private onClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const nextTurn = target.closest("[data-begin-next-turn]");
    if ((nextTurn instanceof Element) === false) {
      return;
    }
    this.session.beginNextTurn();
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
