import { EVENT_TREASURE_FOUND } from "../events/treasure-found-detail.ts";
import { EVENT_TREASURE_DROPPED } from "../events/treasure-dropped.ts";
import { EVENT_TREASURE_RECLAIMED } from "../events/treasure-reclaimed.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import type { SeatedPlayer } from "../players/seated-player.ts";
import { labelForCharacterClass } from "./character-class-label.ts";
import { playerDetails } from "./players-panel-details.ts";

export class PlayersPanel {
  private readonly panel: HTMLElement;
  private openPlayerIdentifier: string | undefined;
  private hearingTreasure = false;

  constructor(
    host: HTMLElement,
    private readonly session: DungeonSession,
  ) {
    const panel = document.createElement("section");
    panel.className = "players-panel";
    panel.setAttribute("data-players-panel", "true");
    panel.addEventListener("click", (event) => {
      this.onClick(event);
    });
    host.append(panel);
    this.panel = panel;
  }

  show(): void {
    if (this.hearingTreasure === false) {
      this.hearingTreasure = true;
      this.listenForTreasureChange(
        this.session.treasureDealer,
        EVENT_TREASURE_FOUND,
      );
      this.listenForTreasureChange(
        this.session.treasureDealer,
        EVENT_TREASURE_RECLAIMED,
      );
      this.listenForTreasureChange(this.session, EVENT_TREASURE_DROPPED);
    }
    this.render();
  }

  listenForTreasureChange(source: EventTarget, eventName: string): void {
    source.addEventListener(eventName, () => {
      this.render();
    });
  }

  private onClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const button = target.closest("[data-player-identifier]");
    if ((button instanceof HTMLButtonElement) === false) {
      return;
    }
    const identifier = button.getAttribute("data-player-identifier");
    if (identifier === null) {
      return;
    }
    if (this.openPlayerIdentifier === identifier) {
      this.openPlayerIdentifier = undefined;
    } else {
      this.openPlayerIdentifier = identifier;
    }
    this.render();
  }

  private render(): void {
    const heading = document.createElement("h2");
    heading.className = "players-panel-heading";
    heading.textContent = "Players";
    const list = document.createElement("ul");
    list.className = "players-panel-list";
    const players = this.session.players();
    for (const player of players) {
      list.append(this.playerRow(player));
    }
    this.panel.replaceChildren(heading, list);
  }

  private playerRow(player: SeatedPlayer): HTMLLIElement {
    const item = document.createElement("li");
    item.className = "players-panel-player";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "players-panel-player-button";
    button.setAttribute("data-player-identifier", player.identifier);
    button.textContent = labelForCharacterClass(player.characterClass);
    item.append(button);
    if (player.identifier === this.openPlayerIdentifier) {
      item.append(playerDetails(player));
    }
    return item;
  }
}
