import type { Board } from "../board/board.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { EVENT_OVERLAY_DRAWN, OverlayDrawn } from "../events/overlay-drawn.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import {
  foundSecretDoorList,
  note,
  searchButton,
  searchLabel,
  searchPrompt,
} from "./secret-door-search-controls.ts";
import {
  EVENT_SECRET_DOOR_FOUND,
  SecretDoorFound,
} from "../events/secret-door-found.ts";
import {
  EVENT_SECRET_DOOR_SEARCH_FAILED,
  SecretDoorSearchFailed,
} from "../events/secret-door-search-failed.ts";

export class SecretDoorSearchPanel {
  private board: Board | undefined;
  private doorsToSearch: readonly SecretDoor[] = [];
  private knownDoors: readonly SecretDoor[] = [];
  private turnHasEnded = false;
  private rollText = "";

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
    this.session.addEventListener(EVENT_SECRET_DOOR_FOUND, (event) => {
      this.onFound(event);
    });
    this.session.addEventListener(EVENT_SECRET_DOOR_SEARCH_FAILED, (event) => {
      this.onSearchFailed(event);
    });
  }

  private onOverlay(event: Event): void {
    if ((event instanceof OverlayDrawn) === false) {
      return;
    }

    this.board = event.board;
    this.doorsToSearch = event.secretDoorsToSearch;
    this.knownDoors = event.foundSecretDoors;
    this.turnHasEnded = event.turnHasEnded;
    if (event.turnHasEnded === false) {
      this.rollText = "";
    }
    this.render();
  }

  private onFound(event: Event): void {
    if ((event instanceof SecretDoorFound) === false) {
      return;
    }
    this.rollText = `You rolled a ${event.roll}. You found a secret door. You can go through it next turn.`;
    this.render();
  }

  private onSearchFailed(event: Event): void {
    if ((event instanceof SecretDoorSearchFailed) === false) {
      return;
    }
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
    const prompt = searchPrompt(this.doorsToSearch.length, this.turnHasEnded);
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
