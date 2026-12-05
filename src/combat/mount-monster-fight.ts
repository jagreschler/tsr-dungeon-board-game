import { MonsterCardDealer } from "../cards/monster-card-dealer.ts";
import { MonsterCardOverlay } from "../cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../cards/monster-card-presenter.ts";
import type { MonsterDeck } from "../cards/monster-deck.ts";
import { EVENT_SPACE_LEFT } from "../movement/space-left.ts";
import { EVENT_TURN_BEGAN } from "../turns/turn.ts";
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
  dealer.listenForRoomEntered(input.session, "monster");
  dealer.listenForMonsterKilled(input.fight);
  dealer.listenForSpaceLeft(input.session);
  input.session.addEventListener(EVENT_SPACE_LEFT, () => {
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
  fight.addEventListener(EVENT_MONSTER_MISSED, (event) => {
    overlay.showResult(resultLabel("Missed", event));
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
