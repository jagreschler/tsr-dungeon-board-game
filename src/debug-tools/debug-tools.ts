import type { DungeonSession } from "../dungeon-session.ts";
import { MonsterCardPreviewListener } from "../event-handlers/monster-card-preview-listener.ts";
import { listen } from "../events/listen.ts";
import { BoardDrawing } from "../events/board-drawing.ts";
import { BoardDrawn } from "../events/board-drawn.ts";
import type { DebugMode } from "./debug-mode.ts";
import { DebugOverlayListener } from "./debug-overlay-listener.ts";
import { ReferenceImagePicker } from "./reference-image-picker.ts";

export class DebugTools {
  private readonly debugMode: DebugMode;

  constructor(debugMode: DebugMode) {
    this.debugMode = debugMode;
  }

  listenForBoardEvents(session: DungeonSession): void {
    const gameContext = session.gameContext;
    const eventBus = gameContext.eventBus;
    listen(
      eventBus,
      BoardDrawing,
      () => {
        const overlay = new DebugOverlayListener(this.debugMode);
        overlay.listenForOverlayDrawn(session);
        const preview = new MonsterCardPreviewListener();
        const previewBus = session.gameContext.eventBus;
        preview.listenForOverlayDrawn(previewBus);
      },
      { once: true },
    );
    listen(
      eventBus,
      BoardDrawn,
      (event) => {
        this.placePicker(event);
      },
      { once: true },
    );
  }

  private placePicker(event: BoardDrawn): void {
    const picker = new ReferenceImagePicker(event.svg);
    picker.place();
  }
}
