import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { appendMoveStepLabels } from "./append-move-step-labels.ts";
import { appendStoredLinkMarks } from "./append-stored-link-marks.ts";
import type { DebugMode } from "./debug-mode.ts";

export class DebugOverlayListener {
  private firstDrawDone = false;

  constructor(private readonly debugMode: DebugMode) {}

  listenForOverlayDrawn(session: EventTarget): void {
    listen(session, OverlayDrawn, (event) => {
      this.onOverlayDrawn(event);
    });
  }

  private onOverlayDrawn(event: OverlayDrawn): void {
    appendStoredLinkMarks(event.overlay, event.board, event.layout);
    appendMoveStepLabels(event.overlay, event.layout, event.stepCounts);
    this.setUpOnFirstDraw(event.svg);
  }

  private setUpOnFirstDraw(svg: SVGSVGElement): void {
    if (this.firstDrawDone === true) {
      return;
    }

    this.firstDrawDone = true;
    if (this.debugMode.hasLinks() === true) {
      svg.setAttribute("data-stored-link-marks-visible", "true");
    }
    if (this.debugMode.hasSteps() === true) {
      svg.setAttribute("data-move-step-labels-visible", "true");
    }
    void import("./bind-reference-overlay.ts").then((module) => {
      module.bindReferenceOverlay(svg, true);
    });
    void import("./bind-move-step-labels.ts").then((module) => {
      module.bindMoveStepLabels(svg, true);
    });
    void import("./bind-stored-link-marks.ts").then((module) => {
      module.bindStoredLinkMarks(svg, true);
    });
  }
}
