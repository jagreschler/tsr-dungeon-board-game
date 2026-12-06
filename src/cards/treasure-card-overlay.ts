import { lookupTreasureCard } from "./lookup-treasure-card.ts";

export class TreasureCardOverlay {
  constructor(private readonly host: HTMLElement) {}

  show(name: string, gold: number): void {
    this.dismiss();
    const overlay = document.createElement("div");
    overlay.setAttribute("data-treasure-card-overlay", "true");
    overlay.className = "card-overlay treasure-card-overlay";

    const step = document.createElement("div");
    step.className = "card-overlay-step";

    const card = document.createElement("article");
    card.setAttribute("data-treasure-card", "true");
    card.setAttribute("data-card-style", "gold");
    card.className = "card treasure-card";

    const image = document.createElement("img");
    image.src = lookupTreasureCard(name);
    image.alt = name;
    card.append(image);
    card.append(caption(name, gold));
    step.append(card);
    overlay.append(step);
    this.host.append(overlay);
  }

  dismiss(): void {
    const overlay = this.host.querySelector("[data-treasure-card-overlay]");
    if (overlay instanceof HTMLElement) {
      overlay.remove();
    }
  }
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
