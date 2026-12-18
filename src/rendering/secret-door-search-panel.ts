import type { Board } from "../models/board.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { SecretDoorFound } from "../events/secret-door-found.ts";
import { SecretDoorSearchFailed } from "../events/secret-door-search-failed.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import {
  foundSecretDoorList,
  note,
  searchButton,
  searchLabel,
  searchPrompt,
} from "./secret-door-search-controls.ts";

export class SecretDoorSearchPanel {
  private board: Board | undefined;
  private doorsToSearch: readonly SecretDoor[] = [];
  private knownDoors: readonly SecretDoor[] = [];
  private rollText = "";

  constructor(
    private readonly panel: HTMLElement,
    private readonly session: DungeonSession,
  ) {}

  listenForSearchEvents(): void {
    this.panel.addEventListener("click", (event) => {
      this.onClick(event);
    });
    const gameContext = this.session.gameContext;
    const eventBus = gameContext.eventBus;
    listen(eventBus, OverlayDrawn, (event) => {
      this.onOverlay(event);
    });
    listen(eventBus, SecretDoorFound, (event) => {
      this.onFound(event);
    });
    listen(eventBus, SecretDoorSearchFailed, (event) => {
      this.onSearchFailed(event);
    });
  }

  private onOverlay(event: OverlayDrawn): void {
    this.board = event.board;
    this.doorsToSearch = event.secretDoorsToSearch;
    this.knownDoors = event.foundSecretDoors;
    const heroTurnState = this.session.heroTurnState();
    if (heroTurnState.turnHasEnded === false) {
      this.rollText = "";
    }
    this.render();
  }

  private onFound(event: SecretDoorFound): void {
    this.rollText = `You rolled a ${event.roll}. You found a secret door. You can go through it next turn.`;
    this.render();
  }

  private onSearchFailed(event: SecretDoorSearchFailed): void {
    this.rollText = `You rolled a ${event.roll}. The secret door stays hidden. You can try again next turn.`;
    this.render();
  }

  private onClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }

    const searchButton = target.closest("[data-search-secret-door]");
    if (searchButton instanceof Element) {
      const fromSpaceIdentifier = searchButton.getAttribute(
        "data-from-space-identifier",
      );
      const toSpaceIdentifier = searchButton.getAttribute(
        "data-to-space-identifier",
      );
      if (fromSpaceIdentifier === null || toSpaceIdentifier === null) {
        return;
      }
      this.session.searchForSecretDoor({
        fromSpaceIdentifier,
        toSpaceIdentifier,
      });
    }
  }

  private render(): void {
    const children: Node[] = [];
    const heroTurnState = this.session.heroTurnState();
    const prompt = searchPrompt(
      this.doorsToSearch.length,
      heroTurnState.turnHasEnded,
    );
    if (prompt !== "") {
      children.push(note("data-secret-door-prompt", prompt));
    }
    const onlyDoor = this.doorsToSearch.length === 1;
    for (const door of this.doorsToSearch) {
      const label = searchLabel(this.board, door, onlyDoor);
      children.push(searchButton(door, label));
    }
    if (this.rollText !== "") {
      children.push(note("data-secret-door-roll", this.rollText));
    }
    if (this.knownDoors.length > 0) {
      children.push(foundSecretDoorList(this.board, this.knownDoors));
    }
    this.panel.replaceChildren(...children);
  }
}
