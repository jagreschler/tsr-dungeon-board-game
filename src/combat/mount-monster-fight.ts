import { MonsterCardDealer } from "../cards/monster-card-dealer.ts";
import { MonsterCardOverlay } from "../cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../cards/monster-card-presenter.ts";
import type { MonsterDeck } from "../cards/monster-deck.ts";
import { EVENT_SPACE_LEFT, spaceLeftDetail } from "../movement/space-left.ts";
import { EVENT_TURN_BEGAN } from "../turns/turn.ts";
import { monsterAttackDetail } from "./monster-attack-detail.ts";
import { monsterAttackWords } from "./monster-attack-words.ts";
import { EVENT_MONSTER_ATTACKED } from "./monster-attack.ts";
import { monsterFightDetail } from "./monster-fight-detail.ts";
import {
  EVENT_MONSTER_KILLED,
  EVENT_MONSTER_MISSED,
  type MonsterFight,
} from "./monster-fight.ts";

export function mountMonsterFight(input: {
  session: EventTarget;
  host: HTMLElement;
  deck: MonsterDeck;
  fight: MonsterFight;
}): void {
  const overlay = new MonsterCardOverlay(input.host);
  const dealer = new MonsterCardDealer(input.deck);
  const presenter = new MonsterCardPresenter(overlay);
  showFightResult(overlay, input.fight);
  showHeroMiss(overlay, input.fight, input.session);
  dealer.listenForRoomEntered(input.session, "monster");
  dealer.listenForMonsterKilled(input.fight);
  dealer.listenForSpaceLeft(input.session);
  input.session.addEventListener(EVENT_SPACE_LEFT, (event) => {
    const detail = spaceLeftDetail(event);
    if (detail !== undefined && detail.cause === "monsterAttack") {
      return;
    }
    overlay.dismiss();
  });
  input.session.addEventListener(EVENT_TURN_BEGAN, () => {
    overlay.dismiss();
  });
  dealer.listenForTurnBegan(input.session);
  presenter.listenForMonsterCardDrawn(dealer);
  presenter.listenForMonsterCardReplayed(dealer);
  rollWhenAttackClicked(input.host, input.fight, dealer);
}

function showFightResult(overlay: MonsterCardOverlay, fight: EventTarget): void {
  fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
    overlay.showResult(resultLabel("Killed", event));
  });
}

function showHeroMiss(
  overlay: MonsterCardOverlay,
  fight: EventTarget,
  session: EventTarget,
): void {
  let monsterLine = "";
  session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
    const detail = monsterAttackDetail(event);
    if (detail === undefined) {
      return;
    }
    const words = monsterAttackWords(detail.result);
    monsterLine = `${words} (${detail.total})`;
  });
  fight.addEventListener(EVENT_MONSTER_MISSED, (event) => {
    const heroLine = resultLabel("You missed", event);
    const label =
      monsterLine.length === 0 ? heroLine : `${heroLine}. ${monsterLine}`;
    overlay.showResult(label);
  });
}

function resultLabel(outcome: string, event: Event): string {
  const detail = monsterFightDetail(event);
  if (detail === undefined) {
    return outcome;
  }
  return `${outcome} (${detail.total})`;
}

function rollWhenAttackClicked(
  host: HTMLElement,
  fight: MonsterFight,
  dealer: MonsterCardDealer,
): void {
  host.addEventListener("click", (event) => {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }
    const roll = target.closest("[data-roll-attack]");
    if ((roll instanceof HTMLButtonElement) === false) {
      return;
    }
    if (roll.disabled) {
      return;
    }
    const card = dealer.cardInPlay();
    if (card === undefined) {
      return;
    }
    fight.roll(card.monsterName, card.spaceIdentifier);
  });
}
