export const EVENT_TREASURE_FOUND = "TreasureFound";

export type TreasureFoundDetail = {
  name: string;
  gold: number;
  goldTotal: number;
};

export function treasureFoundDetail(
  event: Event,
): TreasureFoundDetail | undefined {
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
  if ("name" in value === false) {
    return undefined;
  }
  if (typeof value.name !== "string") {
    return undefined;
  }
  if ("gold" in value === false) {
    return undefined;
  }
  if (typeof value.gold !== "number") {
    return undefined;
  }
  if ("goldTotal" in value === false) {
    return undefined;
  }
  if (typeof value.goldTotal !== "number") {
    return undefined;
  }
  const detail: TreasureFoundDetail = {
    name: value.name,
    gold: value.gold,
    goldTotal: value.goldTotal,
  };
  return detail;
}
