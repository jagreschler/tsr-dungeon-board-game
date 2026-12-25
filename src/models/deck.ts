export type RandomSource = {
  nextFloat: () => number;
};

export class Deck<Card> {
  private cards: Card[];

  constructor(cards: readonly Card[]) {
    this.cards = [...cards];
  }

  shuffle(random: RandomSource): void {
    for (let index = this.cards.length - 1; index > 0; index -= 1) {
      const swapWith = Math.floor(random.nextFloat() * (index + 1));
      const left = this.cards[index];
      const right = this.cards[swapWith];
      if (left === undefined || right === undefined) {
        continue;
      }
      this.cards[index] = right;
      this.cards[swapWith] = left;
    }
  }

  draw(): Card | undefined {
    return this.cards.shift();
  }

  putOnBottom(card: Card): void {
    this.cards.push(card);
  }

  remove(card: Card): boolean {
    const index = this.cards.indexOf(card);
    if (index === -1) {
      return false;
    }
    this.cards.splice(index, 1);
    return true;
  }

  find(matches: (card: Card) => boolean): Card | undefined {
    for (const card of this.cards) {
      if (matches(card) === true) {
        return card;
      }
    }
    return undefined;
  }
}
