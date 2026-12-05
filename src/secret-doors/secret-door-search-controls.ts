import type { Board } from "../board/board.ts";
import { describeSpace } from "../board/describe-space.ts";
import { findSpace } from "../board/find-space.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export function searchPrompt(
  doorCount: number,
  turnHasEnded: boolean,
): string {
  if (doorCount === 0) {
    return "";
  }
  if (turnHasEnded) {
    return "You ended your turn next to a secret door.";
  }
  return "A secret door is next to you. Search to stay and look, or move on.";
}

export function searchButton(
  door: SecretDoor,
  label: string,
): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("data-search-secret-door", "true");
  button.setAttribute("data-from-space-identifier", door.fromSpaceIdentifier);
  button.setAttribute("data-to-space-identifier", door.toSpaceIdentifier);
  button.textContent = label;
  return button;
}

export function searchLabel(
  board: Board | undefined,
  door: SecretDoor,
  onlyDoor: boolean,
): string {
  if (onlyDoor) {
    return "Search for a secret door";
  }
  const name = spaceName(board, door.toSpaceIdentifier);
  return `Search toward ${name}`;
}

export function foundSecretDoorList(
  board: Board | undefined,
  doors: readonly SecretDoor[],
): HTMLUListElement {
  const list = document.createElement("ul");
  list.setAttribute("data-found-secret-doors", "true");
  for (const door of doors) {
    const item = document.createElement("li");
    item.setAttribute("data-found-secret-door", "true");
    const name = spaceName(board, door.toSpaceIdentifier);
    item.textContent = `Found secret door toward ${name}`;
    list.append(item);
  }
  return list;
}

export function note(attribute: string, text: string): HTMLParagraphElement {
  const node = document.createElement("p");
  node.setAttribute(attribute, "true");
  node.textContent = text;
  return node;
}

function spaceName(board: Board | undefined, spaceIdentifier: string): string {
  if (board === undefined) {
    return spaceIdentifier;
  }
  const space = findSpace(board, spaceIdentifier);
  if (space === undefined) {
    return spaceIdentifier;
  }
  return describeSpace(space);
}
