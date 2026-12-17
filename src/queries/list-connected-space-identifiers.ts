import { ReachableSpaceStepCounts } from "./reachable-space-step-counts.ts";

export function listConnectedSpaceIdentifiers(
  startSpaceIdentifier: string,
  neighborsOf: (spaceIdentifier: string) => readonly string[],
): Set<string> {
  const reachableStepCountsQuery = new ReachableSpaceStepCounts({
    neighborsOf,
  });
  const stepCounts = reachableStepCountsQuery.call(
    startSpaceIdentifier,
    Number.MAX_SAFE_INTEGER,
  );
  const connected = new Set(stepCounts.keys());
  connected.add(startSpaceIdentifier);
  return connected;
}
