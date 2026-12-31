import { MONSTER_CARD_NAMES } from "../catalogs/monster-card-names.ts";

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
};

export function monsterSlug(monsterName: string): string {
  return monsterName.trim().toLowerCase().replace(/\s+/g, "-");
}

export class MonsterCardAssetsQuery {
  call(monsterName: string): MonsterCardAssets {
    const slug = monsterSlug(monsterName);
    const entryName = MONSTER_CARD_NAMES.find((name) => {
      return monsterSlug(name) === slug;
    });

    if (monsterName === "Cage Trap") {
      return cageTrapCard();
    }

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

function cageTrapCard(): ArtMonsterCard {
  const card: ArtMonsterCard = {
    imageHref: `${import.meta.env.BASE_URL}cards/trap-cage.jpg`,
    clipHref: undefined,
    statsBox: DEFAULT_STATS_BOX,
  };
  return card;
}

function cardFiles(monsterName: string): ArtMonsterCard {
  const slug = monsterSlug(monsterName);
  const basePath = `${import.meta.env.BASE_URL}cards/${slug}`;
  const foundBox = statsBoxBySlug[slug];
  const statsBox = foundBox === undefined ? DEFAULT_STATS_BOX : foundBox;

  return {
    imageHref: `${basePath}.jpg`,
    clipHref: `${basePath}.mp4`,
    statsBox,
  };
}
