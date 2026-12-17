import { ReachableSpacesQuery } from "./reachable-spaces-query.ts";

export class ConnectedSpacesQuery {
  private readonly neighborsOf: (spaceIdentifier: string) => readonly string[];
  private cachedReachableSpacesQuery: ReachableSpacesQuery | undefined;

  constructor(neighborsOf: (spaceIdentifier: string) => readonly string[]) {
    this.neighborsOf = neighborsOf;
  }

  call(startSpaceIdentifier: string): Set<string> {
    const reachableSpacesQuery = this.reachableSpacesQuery();
    const stepCounts = reachableSpacesQuery.call(
      startSpaceIdentifier,
      Number.MAX_SAFE_INTEGER,
    );
    const connected = new Set(stepCounts.keys());
    connected.add(startSpaceIdentifier);
    return connected;
  }

  private reachableSpacesQuery(): ReachableSpacesQuery {
    if (this.cachedReachableSpacesQuery !== undefined) {
      return this.cachedReachableSpacesQuery;
    }
    const reachableSpacesQuery = new ReachableSpacesQuery({
      neighborsOf: this.neighborsOf,
    });
    this.cachedReachableSpacesQuery = reachableSpacesQuery;
    return reachableSpacesQuery;
  }
}
