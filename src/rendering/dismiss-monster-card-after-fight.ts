import type { MonsterCardOverlay } from "./monster-card-overlay.ts";

export function dismissMonsterCardAfterFight(
  host: HTMLElement,
  overlay: MonsterCardOverlay,
): void {
  host.addEventListener("click", (event) => {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const cardOverlay = target.closest("[data-monster-card-overlay]");
    if ((cardOverlay instanceof HTMLElement) === false) {
      return;
    }
    const result = cardOverlay.querySelector("[data-fight-result]");
    if ((result instanceof HTMLElement) === false) {
      return;
    }
    if (result.hasAttribute("hidden") === true) {
      return;
    }
    overlay.dismiss();
  });
}
