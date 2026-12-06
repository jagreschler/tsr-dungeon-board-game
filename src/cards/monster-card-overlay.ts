import { EVENT_CARD_REVEALED } from "../events/card-revealed.ts";
import { appendMonsterCardOverlay } from "./append-monster-card-overlay.ts";
import type { MonsterCardAssets } from "./lookup-monster-card.ts";
import type { MonsterCombatValues } from "./monster-combat-values.ts";

export class MonsterCardOverlay extends EventTarget {
  private hasPublishedCardRevealed = false;

  constructor(private readonly host: HTMLElement) {
    super();
  }

  show(
    assets: MonsterCardAssets,
    combatValues: MonsterCombatValues | undefined,
    blocksBoard = true,
  ): void {
    if (combatValues === undefined) {
      return;
    }

    this.removeOverlay();
    this.hasPublishedCardRevealed = false;
    const overlay = appendMonsterCardOverlay(
      this.host,
      assets,
      combatValues,
      blocksBoard,
    );
    this.bindOverlay(overlay);

    if (assets.clipHref === undefined) {
      this.publishCardRevealed();
    }
  }

  private bindOverlay(overlay: HTMLElement): void {
    const skip = overlay.querySelector("[data-skip-clip]");
    if (skip instanceof HTMLElement) {
      skip.addEventListener("click", () => {
        this.revealCard(overlay);
      });
    }
    const video = overlay.querySelector("video");
    if (video instanceof HTMLVideoElement) {
      video.addEventListener("ended", () => {
        this.revealCard(overlay);
      });
    }
  }

  showResult(text: string): void {
    const overlay = this.host.querySelector("[data-monster-card-overlay]");
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }

    const clipStep = overlay.querySelector("[data-clip-step]");
    if (clipStep instanceof HTMLElement) {
      clipStep.setAttribute("hidden", "");
    }
    const cardStep = overlay.querySelector("[data-card-step]");
    if (cardStep instanceof HTMLElement) {
      cardStep.removeAttribute("hidden");
    }
    const result = overlay.querySelector("[data-fight-result]");
    if (result instanceof HTMLElement) {
      result.textContent = text;
      result.removeAttribute("hidden");
    }
    const roll = overlay.querySelector("[data-roll-attack]");
    if (roll instanceof HTMLButtonElement) {
      roll.disabled = true;
    }
  }

  dismiss(): void {
    this.removeOverlay();
  }

  private revealCard(overlay: HTMLElement): void {
    const video = overlay.querySelector("video");
    if (video instanceof HTMLVideoElement) {
      video.pause();
    }

    const clipStep = overlay.querySelector("[data-clip-step]");
    if (clipStep instanceof HTMLElement) {
      clipStep.setAttribute("hidden", "");
    }
    const cardStep = overlay.querySelector("[data-card-step]");
    if (cardStep instanceof HTMLElement) {
      cardStep.removeAttribute("hidden");
    }
    this.publishCardRevealed();
  }

  private publishCardRevealed(): void {
    if (this.hasPublishedCardRevealed) {
      return;
    }

    this.hasPublishedCardRevealed = true;
    this.dispatchEvent(new CustomEvent(EVENT_CARD_REVEALED));
  }

  private removeOverlay(): void {
    const overlay = this.host.querySelector("[data-monster-card-overlay]");
    if (overlay instanceof HTMLElement) {
      overlay.remove();
    }
  }
}
