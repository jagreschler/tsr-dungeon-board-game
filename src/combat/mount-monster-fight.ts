import { MonsterCardDealer } from "../cards/monster-card-dealer.ts";
import { MonsterCardOverlay } from "../cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../cards/monster-card-presenter.ts";
import type { Deck } from "../cards/deck.ts";
import { listen } from "../events/listen.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { SpaceLeft } from "../events/space-left.ts";
import { TurnBegan } from "../events/turn-began.ts";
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
  listen(input.session, SpaceLeft, (event) => {
    if (event.cause === "monsterAttack") {
      return;
    }
    overlay.dismiss();
  });
  listen(input.session, TurnBegan, () => {
    overlay.dismiss();
  });
  dealer.listenForTurnBegan(input.session);
  presenter.listenForMonsterCardDrawn(dealer);
  presenter.listenForMonsterCardReplayed(dealer);
  rollWhenAttackClicked(input.host, input.fight, dealer);
}

function showFightResult(overlay: MonsterCardOverlay, fight: EventTarget): void {
  listen(fight, MonsterKilled, (event) => {
    overlay.showResult(`Killed (${event.total})`);
  });
}

function showMonsterAttack(overlay: MonsterCardOverlay, session: EventTarget): void {
  listen(session, MonsterAttacked, (event) => {
    const label = monsterAttackLabel(event);
    overlay.showResult(label);
  });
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
    if (roll.disabled === true) {
      return;
    }
    const card = dealer.cardInPlay();
    if (card === undefined) {
      return;
    }
    fight.roll(card.monsterName, card.spaceIdentifier);
  });
}
