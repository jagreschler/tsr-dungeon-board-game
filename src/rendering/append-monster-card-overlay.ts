import { IMMUNE } from "../catalogs/immune.ts";
import type { MonsterCombatValues } from "../catalogs/monster-combat-values.ts";
import type {
  MonsterCardAssets,
  MonsterStatsBox,
} from "../queries/monster-card-assets-query.ts";

export function appendMonsterCardOverlay(
  host: HTMLElement,
  assets: MonsterCardAssets,
  combatValues: MonsterCombatValues | undefined,
  monsterName: string,
  blocksBoard = true,
): HTMLElement {
  const overlay = document.createElement("div");
  overlay.setAttribute("data-monster-card-overlay", "true");
  overlay.setAttribute("data-blocks-board", blocksBoard ? "true" : "false");
  overlay.className = "card-overlay";
  if (blocksBoard === false) {
    overlay.classList.add("monster-card-overlay-aside");
  }

  if (assets.clipHref !== undefined) {
    overlay.append(clipStep(assets.clipHref));
  }

  const card = cardStep(
    assets,
    combatValues,
    monsterName,
    assets.clipHref !== undefined,
  );
  overlay.append(card);
  host.append(overlay);
  return overlay;
}

function clipStep(clipHref: string): HTMLElement {
  const step = document.createElement("div");
  step.setAttribute("data-clip-step", "true");
  step.className = "card-overlay-step";

  const video = document.createElement("video");
  video.src = clipHref;
  video.muted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("data-encounter-clip", "true");

  const skip = document.createElement("button");
  skip.type = "button";
  skip.setAttribute("data-skip-clip", "true");
  skip.textContent = "Skip";

  step.append(video, skip);
  void video.play().catch(() => {});
  return step;
}

function cardStep(
  assets: MonsterCardAssets,
  combatValues: MonsterCombatValues | undefined,
  monsterName: string,
  startsHidden: boolean,
): HTMLElement {
  const step = document.createElement("div");
  step.setAttribute("data-card-step", "true");
  step.className = "card-overlay-step";
  if (startsHidden) {
    step.setAttribute("hidden", "");
  }

  const card = document.createElement("article");
  card.setAttribute("data-monster-card", "true");
  card.setAttribute("data-card-style", "red");
  card.className = "card";

  const imageHref = assets.imageHref;
  if (imageHref !== undefined) {
    const image = document.createElement("img");
    image.src = imageHref;
    image.alt = monsterName;
    card.append(image);
  }

  if (combatValues !== undefined) {
    card.append(statsCaption(combatValues, assets.statsBox));
  }

  const roll = document.createElement("button");
  roll.type = "button";
  roll.setAttribute("data-roll-attack", "true");
  roll.textContent = "Roll";

  const result = document.createElement("p");
  result.className = "monster-card-fight-result";
  result.setAttribute("data-fight-result", "true");
  result.setAttribute("hidden", "");

  step.append(card, roll, result);
  return step;
}

function statsCaption(
  combatValues: MonsterCombatValues,
  statsBox: MonsterStatsBox,
): HTMLElement {
  const caption = document.createElement("div");
  const inkClass =
    statsBox.ink === "parchment"
      ? "monster-card-stats-parchment"
      : "card-stats-ink";
  caption.className = `card-stats ${inkClass}`;
  caption.setAttribute("data-monster-card-stats", "true");
  caption.setAttribute("data-stats-box", "true");
  caption.style.top = `${statsBox.topPercent}%`;
  caption.style.height = `${statsBox.heightPercent}%`;

  const name = document.createElement("p");
  name.className = "card-stats-name";
  name.textContent = combatValues.name;

  const columns = document.createElement("div");
  columns.className = "monster-card-stats-columns";
  columns.append(
    valueList([
      `Lightning ${combatLabel(combatValues.lightning)}`,
      `Fireball ${combatLabel(combatValues.fireball)}`,
    ]),
    valueList([
      `Wizard ${combatLabel(combatValues.wizard)}`,
      `Superhero ${combatLabel(combatValues.superhero)}`,
    ]),
    valueList([
      `Hero ${combatLabel(combatValues.hero)}`,
      `Elf ${combatLabel(combatValues.elf)}`,
    ]),
  );

  caption.append(name, columns);
  return caption;
}

function combatLabel(value: number): string {
  if (value === IMMUNE) {
    return "-";
  }
  return `${value}`;
}

function valueList(lines: string[]): HTMLUListElement {
  const list = document.createElement("ul");
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  return list;
}
