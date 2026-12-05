export type Die = {
  roll(): number;
};

export class FairDie implements Die {
  roll(): number {
    const face = Math.floor(Math.random() * 6) + 1;
    return face;
  }
}
