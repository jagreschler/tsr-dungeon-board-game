export const EVENT_TREASURE_RECLAIMED = "TreasureReclaimed";

export type ReclaimedCard = {
  name: string;
  gold: number;
};

export type TreasureReclaimedDetail = {
  cards: readonly ReclaimedCard[];
  goldTotal: number;
};

export function treasureReclaimedDetail(
  event: Event,
): TreasureReclaimedDetail | undefined {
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
  const cards = readCards(value);
  const goldTotal = readGoldTotal(value);
  if (cards === undefined) {
    return undefined;
  }
  if (goldTotal === undefined) {
    return undefined;
  }
  const detail: TreasureReclaimedDetail = {
    cards,
    goldTotal,
  };
  return detail;
}

function readGoldTotal(value: object): number | undefined {
  if ("goldTotal" in value === false) {
    return undefined;
  }
  if (typeof value.goldTotal !== "number") {
    return undefined;
  }
  return value.goldTotal;
}

function readCards(value: object): ReclaimedCard[] | undefined {
  if ("cards" in value === false) {
    return undefined;
  }
  if (Array.isArray(value.cards) === false) {
    return undefined;
  }
  const cards: ReclaimedCard[] = [];
  for (const item of value.cards) {
    const card = readCard(item);
    if (card === undefined) {
      return undefined;
    }
    cards.push(card);
  }
  return cards;
}

function readCard(item: unknown): ReclaimedCard | undefined {
  if (typeof item !== "object") {
    return undefined;
  }
  if (item === null) {
    return undefined;
  }
  if ("name" in item === false) {
    return undefined;
  }
  if (typeof item.name !== "string") {
    return undefined;
  }
  if ("gold" in item === false) {
    return undefined;
  }
  if (typeof item.gold !== "number") {
    return undefined;
  }
  const card: ReclaimedCard = {
    name: item.name,
    gold: item.gold,
  };
  return card;
}
