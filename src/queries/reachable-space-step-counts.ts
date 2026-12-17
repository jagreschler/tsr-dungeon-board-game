export type SpaceReachabilityRules = {
  neighborsOf: (spaceIdentifier: string) => readonly string[];
  isBlocked?: (spaceIdentifier: string) => boolean;
  isStoppingSpace?: (spaceIdentifier: string) => boolean;
};

export class ReachableSpaceStepCounts {
  private readonly rules: SpaceReachabilityRules;

  constructor(rules: SpaceReachabilityRules) {
    this.rules = rules;
  }

  call(
    startSpaceIdentifier: string,
    maximumStepCount: number,
  ): Map<string, number> {
    const reachable = new Map<string, number>();
    const visited = new Set<string>([startSpaceIdentifier]);
    const queue: { spaceIdentifier: string; steps: number }[] = [
      { spaceIdentifier: startSpaceIdentifier, steps: 0 },
    ];

    while (queue.length > 0) {
      const current = queue.shift();
      if (current === undefined || current.steps >= maximumStepCount) {
        continue;
      }

      const neighbors = this.rules.neighborsOf(current.spaceIdentifier);
      for (const neighborIdentifier of neighbors) {
        if (visited.has(neighborIdentifier) === true) {
          continue;
        }

        const blocked = this.spaceIsBlocked(neighborIdentifier);
        if (blocked === true) {
          continue;
        }

        const steps = current.steps + 1;
        visited.add(neighborIdentifier);
        reachable.set(neighborIdentifier, steps);

        const stoppingSpace = this.spaceStopsMovement(neighborIdentifier);
        if (stoppingSpace === true) {
          continue;
        }

        queue.push({
          spaceIdentifier: neighborIdentifier,
          steps,
        });
      }
    }

    return reachable;
  }

  private spaceIsBlocked(spaceIdentifier: string): boolean {
    if (this.rules.isBlocked === undefined) {
      return false;
    }
    return this.rules.isBlocked(spaceIdentifier) === true;
  }

  private spaceStopsMovement(spaceIdentifier: string): boolean {
    if (this.rules.isStoppingSpace === undefined) {
      return false;
    }
    return this.rules.isStoppingSpace(spaceIdentifier) === true;
  }
}
