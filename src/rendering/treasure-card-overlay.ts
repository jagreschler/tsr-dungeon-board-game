import type { TreasureCard } from "../models/treasure-card.ts";
import { TreasureCardImageQuery } from "../queries/treasure-card-image-query.ts";

export class TreasureCardOverlay {
  constructor(private readonly host: HTMLElement) {}

  show(name: string, gold: number): void {
    const overlay = this.overlayElement();
    const step = document.createElement("div");
    step.className = "card-overlay-step";
    const card = treasureCard(name, gold);
    step.append(card);
    overlay.append(step);
  }

  showReclaimed(cards: readonly TreasureCard[]): void {
    const overlay = this.overlayElement();
    const notice = reclaimedNotice(cards);
    overlay.append(notice);
  }

  dismiss(): void {
    const overlay = this.host.querySelector("[data-treasure-card-overlay]");
    if (overlay instanceof HTMLElement) {
      overlay.remove();
    }
  }

  private overlayElement(): HTMLElement {
    const existing = this.host.querySelector("[data-treasure-card-overlay]");
    if (existing instanceof HTMLElement) {
      return existing;
    }
    const overlay = document.createElement("div");
    overlay.setAttribute("data-treasure-card-overlay", "true");
    overlay.className = "card-overlay treasure-card-overlay";
    overlay.addEventListener("click", () => {
      this.dismiss();
    });
    this.host.append(overlay);
    return overlay;
  }
}

function treasureCard(name: string, gold: number): HTMLElement {
  const card = document.createElement("article");
  card.setAttribute("data-treasure-card", "true");
  card.setAttribute("data-card-style", "gold");
  card.className = "card treasure-card";

  const image = document.createElement("img");
  const query = new TreasureCardImageQuery();
  const imageHref = query.call(name);
  image.src = imageHref;
  image.alt = name;
  card.append(image);
  card.append(caption(name, gold));
  return card;
}

function caption(name: string, gold: number): HTMLElement {
  const box = document.createElement("div");
  box.className = "card-stats card-stats-ink treasure-card-caption";
  box.setAttribute("data-treasure-caption", "true");

  const title = document.createElement("p");
  title.className = "card-stats-name";
  title.textContent = name;

  const value = document.createElement("p");
  value.className = "card-stats-name";
  value.textContent = `${gold} gold`;

  box.append(title);
  box.append(value);
  return box;
}

function reclaimedNotice(cards: readonly TreasureCard[]): HTMLElement {
  const step = document.createElement("div");
  step.className = "card-overlay-step";
  step.setAttribute("data-treasure-reclaimed", "true");

  const message = document.createElement("p");
  message.className = "treasure-reclaimed";
  message.textContent = "You picked your dropped cards back up.";

  const list = document.createElement("ul");
  list.className = "treasure-reclaimed-list";
  for (const card of cards) {
    const item = document.createElement("li");
    item.textContent = `${card.name}, ${card.gold} gold`;
    list.append(item);
  }
  step.append(message);
  step.append(list);
  return step;
}
