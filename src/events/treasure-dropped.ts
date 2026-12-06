export const EVENT_TREASURE_DROPPED = "TreasureDropped";

export type TreasureDroppedDetail = {
  goldTotal: number;
};

export function treasureDroppedDetail(
  event: Event,
): TreasureDroppedDetail | undefined {
  if ((event instanceof CustomEvent) === false) {
    return undefined;
  }
  const value: unknown = event.detail;
  if (typeof value !== "object") {
    return undefined;
  }
  if (value === null) {
    return undefined;
  }
  if ("goldTotal" in value === false) {
    return undefined;
  }
  if (typeof value.goldTotal !== "number") {
    return undefined;
  }
  const detail: TreasureDroppedDetail = {
    goldTotal: value.goldTotal,
  };
  return detail;
}
