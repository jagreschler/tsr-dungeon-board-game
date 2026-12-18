import type { BoardLayout, SpacePlacement } from "../models/space-placement.ts";

export class SpacePlacementQuery {
  private readonly layout: BoardLayout;

  constructor(layout: BoardLayout) {
    this.layout = layout;
  }

  call(spaceIdentifier: string): SpacePlacement | undefined {
    return this.layout.placements.find((placement) => {
      return placement.spaceIdentifier === spaceIdentifier;
    });
  }
}
