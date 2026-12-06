export const EVENT_BOARD_DRAWING = "BoardDrawing";

export class BoardDrawing extends Event {
  static readonly eventName = EVENT_BOARD_DRAWING;

  constructor() {
    super(BoardDrawing.eventName);
  }
}
