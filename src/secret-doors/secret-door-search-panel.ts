import type { Board } from "../board/board.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import type { OverlayDrawnDetail } from "../events/overlay-drawn.ts";
import { EVENT_OVERLAY_DRAWN } from "../events/overlay-drawn.ts";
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
  EVENT_SECRET_DOOR_SEARCH_FAILED,
  type SecretDoorRolledDetail,
} from "../events/secret-door-events.ts";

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
      this.onRoll(event, true);
    });
    this.session.addEventListener(EVENT_SECRET_DOOR_SEARCH_FAILED, (event) => {
      this.onRoll(event, false);
    });
  }

  private onOverlay(event: Event): void {
    if ((event instanceof CustomEvent) === false) {
      return;
    }

    const detail = event.detail as OverlayDrawnDetail;
    this.board = detail.board;
    this.doorsToSearch = detail.secretDoorsToSearch;
    this.knownDoors = detail.foundSecretDoors;
    this.turnHasEnded = detail.turnHasEnded;
    if (detail.turnHasEnded === false) {
      this.rollText = "";
    }
    this.render();
  }

  private onRoll(event: Event, found: boolean): void {
    if ((event instanceof CustomEvent) === false) {
      return;
    }

    const detail = event.detail as SecretDoorRolledDetail;
    if (found) {
      this.rollText = `You rolled a ${detail.roll}. You found a secret door. You can go through it next turn.`;
    } else {
      this.rollText = `You rolled a ${detail.roll}. The secret door stays hidden. You can try again next turn.`;
    }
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
