import { buildBoard } from "../factories/board-factory.ts";
import { dungeonLinkTuples } from "../catalogs/map-data/board-links.ts";
import { dungeonTraces } from "../catalogs/map-data/dungeon-traces.ts";
import { createConnection } from "../factories/connection-factory.ts";
import { spaceFromTrace } from "../factories/expand-traced-space.ts";

export const dungeonBoard = buildBoard(
  dungeonTraces.map(spaceFromTrace),
  dungeonLinkTuples.map((tuple) => {
    return createConnection(tuple[0], tuple[1], tuple[2]);
  }),
);
