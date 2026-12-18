import type { Board } from "../models/board.ts";
import { SpaceDescriptionQuery } from "../queries/space-description-query.ts";
import { SpaceQuery } from "../queries/space-query.ts";
import { SpacePlacementQuery } from "../queries/space-placement-query.ts";
import { boxFromPlacement } from "../models/placement-box.ts";
import type { Space } from "../models/space.ts";
import type { BoardLayout, SpacePlacement } from "../models/space-placement.ts";
import { GenerateBoxMoveHighlight } from "./generate-box-move-highlight.ts";
import { GenerateCircleMoveHighlight } from "./generate-circle-move-highlight.ts";
import { GenerateOutlineMoveHighlight } from "./generate-outline-move-highlight.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

export class GenerateMoveHighlights {
  constructor(
    private readonly board: Board,
    private readonly layout: BoardLayout,
    private readonly reachableSpaceIdentifiers: ReadonlySet<string>,
  ) {}

  element(): SVGGElement {
    const group = document.createElementNS(SVG_NAMESPACE, "g");
    group.setAttribute("data-move-highlights", "true");

    for (const spaceIdentifier of this.reachableSpaceIdentifiers) {
      const spacePlacementQuery = new SpacePlacementQuery(this.layout);
      const placement = spacePlacementQuery.call(spaceIdentifier);
      if (placement === undefined) {
        continue;
      }

      const spaceQuery = new SpaceQuery(this.board);
      const space = spaceQuery.call(spaceIdentifier);
      const highlight = document.createElementNS(SVG_NAMESPACE, "g");
      highlight.setAttribute("data-move-highlight", spaceIdentifier);
      if (space !== undefined) {
        const title = document.createElementNS(SVG_NAMESPACE, "title");
        const spaceDescriptionQuery = new SpaceDescriptionQuery();
        const description = spaceDescriptionQuery.call(space);
        title.textContent = description;
        highlight.append(title);
      }
      highlight.append(shapeForPlacement(space, placement));
      group.append(highlight);
    }

    return group;
  }
}

function shapeForPlacement(
  space: Space | undefined,
  placement: SpacePlacement,
): SVGElement {
  const box = boxFromPlacement(placement);

  if (space !== undefined && space.kind === "mainStaircase") {
    return new GenerateCircleMoveHighlight(box).element();
  }

  if (placement.outline.length >= 4) {
    return new GenerateOutlineMoveHighlight(placement.outline).element();
  }

  return new GenerateBoxMoveHighlight(box).element();
}
