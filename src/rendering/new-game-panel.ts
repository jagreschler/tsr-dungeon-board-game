import { StartNewGame } from "../commands/start-new-game.ts";
import type { DungeonSession } from "../dungeon-session.ts";

export function mountNewGamePanel(
  app: HTMLElement,
  session: DungeonSession,
): void {
  const panel = document.createElement("section");
  panel.className = "new-game-panel";
  panel.setAttribute("data-new-game-panel", "true");
  app.append(panel);
  const view = new NewGamePanel(panel, session);
  view.listenForPanelEvents();
}

class NewGamePanel {
  private readonly panel: HTMLElement;
  private readonly session: DungeonSession;

  constructor(panel: HTMLElement, session: DungeonSession) {
    this.panel = panel;
    this.session = session;
  }

  listenForPanelEvents(): void {
    this.panel.addEventListener("click", (event) => {
      this.onClick(event);
    });
    this.renderResting(false);
  }

  private onClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const newGame = target.closest("[data-new-game]");
    if (newGame instanceof Element === true) {
      this.renderQuestion();
      return;
    }
    const cancel = target.closest("[data-cancel-new-game]");
    if (cancel instanceof Element === true) {
      this.renderResting(true);
      return;
    }
    const confirm = target.closest("[data-confirm-new-game]");
    if ((confirm instanceof Element) === false) {
      return;
    }
    const gameContext = this.session.gameContext;
    const startNewGameCommand = new StartNewGame(gameContext);
    startNewGameCommand.call();
  }

  private renderResting(focusButton: boolean): void {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("data-new-game", "true");
    button.textContent = "New game";
    this.panel.replaceChildren(button);
    if (focusButton === true) {
      button.focus();
    }
  }

  private renderQuestion(): void {
    const question = document.createElement("p");
    question.textContent = "Start a new game? This erases your saved game.";
    const startOver = document.createElement("button");
    startOver.type = "button";
    startOver.setAttribute("data-confirm-new-game", "true");
    startOver.textContent = "Start over";
    const keepPlaying = document.createElement("button");
    keepPlaying.type = "button";
    keepPlaying.setAttribute("data-cancel-new-game", "true");
    keepPlaying.textContent = "Keep playing";
    this.panel.replaceChildren(question, startOver, keepPlaying);
    keepPlaying.focus();
  }
}
