export const EVENT_BOARD_DRAWN = "BoardDrawn";

export class BoardDrawn extends Event {
  static readonly eventName = EVENT_BOARD_DRAWN;

  constructor(readonly svg: SVGSVGElement) {
    super(BoardDrawn.eventName);
  }
}
