import { dungeonTraces } from "../catalogs/map-data/dungeon-traces.ts";
import { placementFromTrace } from "../factories/expand-traced-space.ts";
import type { BoardLayout } from "../models/space-placement.ts";

export const dungeonLayout: BoardLayout = {
  placements: dungeonTraces.map(placementFromTrace),
};
