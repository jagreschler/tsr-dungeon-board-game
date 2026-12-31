import type { MonsterCombatValues } from "../catalogs/monster-combat-values.ts";
import { CardRevealed } from "../events/card-revealed.ts";
import type { EventBus } from "../events/event-bus.ts";
import { appendMonsterCardOverlay } from "./append-monster-card-overlay.ts";
import type { MonsterCardAssets } from "../queries/monster-card-assets-query.ts";

export class MonsterCardOverlay {
  private readonly host: HTMLElement;
  private readonly eventBus: EventBus;
  private hasPublishedCardRevealed = false;

  constructor(host: HTMLElement, eventBus: EventBus) {
    this.host = host;
    this.eventBus = eventBus;
  }

  show(
    assets: MonsterCardAssets,
    combatValues: MonsterCombatValues | undefined,
    blocksBoard = true,
  ): void {
    if (combatValues === undefined) {
      if (assets.imageHref === undefined) {
        return;
      }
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
    if (this.hasPublishedCardRevealed === true) {
      return;
    }

    this.hasPublishedCardRevealed = true;
    const revealed = new CardRevealed();
    this.eventBus.publish(revealed);
  }

  private removeOverlay(): void {
    const overlay = this.host.querySelector("[data-monster-card-overlay]");
    if (overlay instanceof HTMLElement) {
      overlay.remove();
    }
  }
}
