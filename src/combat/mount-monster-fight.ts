import { MonsterCardDealer } from "../cards/monster-card-dealer.ts";
import { MonsterCardOverlay } from "../cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../cards/monster-card-presenter.ts";
import type { Deck } from "../cards/deck.ts";
import { EVENT_SPACE_LEFT, SpaceLeft } from "../events/space-left.ts";
import { EVENT_TURN_BEGAN } from "../events/turn-began.ts";
import {
  EVENT_MONSTER_ATTACKED,
  MonsterAttacked,
} from "../events/monster-attacked.ts";
import {
  EVENT_MONSTER_KILLED,
  MonsterKilled,
} from "../events/monster-killed.ts";
import { monsterAttackLabel } from "./monster-attack-words.ts";
import type { MonsterFight } from "./monster-fight.ts";

export function mountMonsterFight(input: {
  session: EventTarget;
  host: HTMLElement;
  deck: Deck<string>;
  fight: MonsterFight;
}): void {
  const overlay = new MonsterCardOverlay(input.host);
  const dealer = new MonsterCardDealer(input.deck);
  const presenter = new MonsterCardPresenter(overlay);
  showFightResult(overlay, input.fight);
  showMonsterAttack(overlay, input.session);
  dealer.listenForRoomEntered(input.session, "monster");
  dealer.listenForMonsterKilled(input.fight);
  dealer.listenForSpaceLeft(input.session);
  input.session.addEventListener(EVENT_SPACE_LEFT, (event) => {
    if ((event instanceof SpaceLeft) === false) {
      return;
    }
    if (event.cause === "monsterAttack") {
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

function showMonsterAttack(overlay: MonsterCardOverlay, session: EventTarget): void {
  session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
    if ((event instanceof MonsterAttacked) === false) {
      return;
    }
    const label = monsterAttackLabel(event);
    overlay.showResult(label);
  });
}

function resultLabel(outcome: string, event: Event): string {
  if ((event instanceof MonsterKilled) === false) {
    return outcome;
  }
  return `${outcome} (${event.total})`;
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
