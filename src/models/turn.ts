export class Turn {
  private ended = false;
  private turnsToSkip = 0;

  hasEnded(): boolean {
    return this.ended;
  }

  recordEnded(): void {
    this.ended = true;
  }

  recordBegun(): void {
    this.ended = false;
  }

  skipNextTurn(): void {
    this.turnsToSkip += 1;
  }

  hasSkipPending(): boolean {
    return this.turnsToSkip > 0;
  }

  clearSkipPending(): void {
    if (this.turnsToSkip === 0) {
      return;
    }
    this.turnsToSkip -= 1;
  }
}
