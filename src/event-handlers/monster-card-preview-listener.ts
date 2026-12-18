import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";

export class MonsterCardPreviewListener {
  private keysAreBound = false;

  listenForOverlayDrawn(eventBus: EventBus): void {
    listen(eventBus, OverlayDrawn, (event) => {
      this.onOverlayDrawn(event);
    });
  }

  private onOverlayDrawn(event: OverlayDrawn): void {
    this.bindKeysIfNeeded(event.svg);
  }

  private bindKeysIfNeeded(svg: SVGSVGElement): void {
    if (this.keysAreBound === true) {
      return;
    }

    this.keysAreBound = true;
    void import("../debug-tools/bind-monster-card-preview.ts").then((module) => {
      module.bindMonsterCardPreview(svg, true);
    });
  }
}
