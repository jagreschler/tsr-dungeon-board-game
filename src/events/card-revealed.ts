export const EVENT_CARD_REVEALED = "CardRevealed";

export class CardRevealed extends Event {
  constructor() {
    super(EVENT_CARD_REVEALED);
  }
}
