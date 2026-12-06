export const EVENT_BOARD_DRAWN = "BoardDrawn";

export class BoardDrawn extends Event {
  constructor(readonly svg: SVGSVGElement) {
    super(EVENT_BOARD_DRAWN);
  }
}
