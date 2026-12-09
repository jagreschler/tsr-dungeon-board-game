import type { DungeonSession } from "../dungeon-session.ts";
import { MonsterCardPreviewListener } from "../event-handlers/monster-card-preview-listener.ts";
import { listen } from "../events/listen.ts";
import { BoardDrawing } from "../events/board-drawing.ts";
import { BoardDrawn } from "../events/board-drawn.ts";
import type { DebugMode } from "./debug-mode.ts";
import { DebugOverlayListener } from "./debug-overlay-listener.ts";
import { ReferenceImagePicker } from "./reference-image-picker.ts";

export class DebugTools {
  constructor(private readonly debugMode: DebugMode) {}

  listenForBoardEvents(session: DungeonSession): void {
    listen(
      session,
      BoardDrawing,
      () => {
        const overlay = new DebugOverlayListener(this.debugMode);
        overlay.listenForOverlayDrawn(session);
        const preview = new MonsterCardPreviewListener();
        preview.listenForOverlayDrawn(session);
      },
      { once: true },
    );
    listen(
      session,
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
