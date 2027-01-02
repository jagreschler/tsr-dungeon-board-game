import { MONSTER_CARD_NAMES } from "../catalogs/monster-card-names.ts";
import { TRAP_CARD_NAMES } from "../catalogs/trap-card-names.ts";
import { IsTrapCardQuery } from "./is-trap-card-query.ts";

export type CaptionInk = "dark" | "parchment";

export type MonsterStatsBox = {
  topPercent: number;
  heightPercent: number;
  ink: CaptionInk;
};

export type UndefinedMonsterCard = {
  imageHref: undefined;
  clipHref: undefined;
  statsBox: MonsterStatsBox;
};

export type ArtMonsterCard = {
  imageHref: string;
  clipHref: string | undefined;
  statsBox: MonsterStatsBox;
};

export type MonsterCardAssets = UndefinedMonsterCard | ArtMonsterCard;

const DEFAULT_STATS_BOX: MonsterStatsBox = {
  topPercent: 74.8,
  heightPercent: 16,
  ink: "dark",
};

const statsBoxBySlug: Record<string, MonsterStatsBox> = {
  goblins: {
    topPercent: 76,
    heightPercent: 20,
    ink: "parchment",
  },
  "giant-lizard": { topPercent: 67, heightPercent: 19, ink: "dark" },
  "giant-rats": { topPercent: 74, heightPercent: 17, ink: "dark" },
  skeleton: { topPercent: 78.4, heightPercent: 16, ink: "dark" },
  "giant-spider": { topPercent: 78.6, heightPercent: 13.6, ink: "dark" },
  "evil-superhero": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  gargoyle: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "giant-snake": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  mummy: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  ogre: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  werewolf: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  giant: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "green-slime": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  troll: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "black-pudding": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "purple-worm": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  vampire: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  witch: { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "blue-dragon": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "evil-wizard": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
  "red-dragon": { topPercent: 74.8, heightPercent: 16, ink: "parchment" },
};

export function monsterSlug(monsterName: string): string {
  return monsterName.trim().toLowerCase().replace(/\s+/g, "-");
}

export class MonsterCardAssetsQuery {
  call(monsterName: string): MonsterCardAssets {
    const slug = monsterSlug(monsterName);
    const cardNames = [...MONSTER_CARD_NAMES, ...TRAP_CARD_NAMES];
    const entryName = cardNames.find((name) => {
      return monsterSlug(name) === slug;
    });

    if (entryName === undefined) {
      const card: UndefinedMonsterCard = {
        imageHref: undefined,
        clipHref: undefined,
        statsBox: DEFAULT_STATS_BOX,
      };
      return card;
    }

    return cardFiles(entryName);
  }
}

function cardFiles(monsterName: string): ArtMonsterCard {
  const slug = monsterSlug(monsterName);
  const basePath = `${import.meta.env.BASE_URL}cards/${slug}`;
  const foundBox = statsBoxBySlug[slug];
  const statsBox = foundBox === undefined ? DEFAULT_STATS_BOX : foundBox;
  const isTrapCardQuery = new IsTrapCardQuery();
  const isTrap = isTrapCardQuery.call(monsterName);
  let clipHref: string | undefined = `${basePath}.mp4`;
  if (isTrap === true) {
    clipHref = undefined;
  }

  return {
    imageHref: `${basePath}.jpg`,
    clipHref,
    statsBox,
  };
}
