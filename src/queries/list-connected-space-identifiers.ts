import { ReachableSpacesQuery } from "./reachable-spaces-query.ts";

export function listConnectedSpaceIdentifiers(
  startSpaceIdentifier: string,
  neighborsOf: (spaceIdentifier: string) => readonly string[],
): Set<string> {
  const reachableSpacesQuery = new ReachableSpacesQuery({
    neighborsOf,
  });
  const stepCounts = reachableSpacesQuery.call(
    startSpaceIdentifier,
    Number.MAX_SAFE_INTEGER,
  );
  const connected = new Set(stepCounts.keys());
  connected.add(startSpaceIdentifier);
  return connected;
}
