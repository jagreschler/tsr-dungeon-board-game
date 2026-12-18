import { MonsterCardDealer } from "../cards/monster-card-dealer.ts";
import { MonsterCardOverlay } from "../cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../cards/monster-card-presenter.ts";
import type { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { Deck } from "../models/deck.ts";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";
import { HeroUnharmed } from "../events/hero-unharmed.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { TurnBegan } from "../events/turn-began.ts";
import type { EventBus } from "../events/event-bus.ts";
import { monsterAttackLabel } from "./monster-attack-words.ts";

export function mountMonsterFight(input: {
  session: EventTarget;
  host: HTMLElement;
  deck: Deck<string>;
  fight: HeroAttackMonster;
  characterClass: CharacterClass;
  gameContext: GameContext;
}): void {
  const gameContext = input.gameContext;
  const eventBus = gameContext.eventBus;
  const overlay = new MonsterCardOverlay(input.host, eventBus);
  const dealer = new MonsterCardDealer(gameContext, input.deck);
  const presenter = new MonsterCardPresenter(overlay);
  showFightResult(overlay, gameContext);
  showMonsterAttack(overlay, eventBus);
  dealer.listenForRoomEntered(input.session, "monster");
  dealer.listenForMonsterKilled();
  dealer.listenForHeroMoved(input.session);
  listen(input.session, HeroMoved, (event) => {
    if (event.cause === "monsterAttack") {
      return;
    }
    overlay.dismiss();
  });
  listen(eventBus, TurnBegan, () => {
    overlay.dismiss();
  });
  dealer.listenForTurnBegan(eventBus);
  presenter.listenForMonsterCardDrawn(eventBus);
  presenter.listenForMonsterCardReplayed(eventBus);
  rollWhenAttackClicked(input.host, input.fight, dealer, input.characterClass);
}

function showFightResult(
  overlay: MonsterCardOverlay,
  gameContext: GameContext,
): void {
  const eventBus = gameContext.eventBus;
  listen(eventBus, MonsterKilled, (event) => {
    overlay.showResult(`Killed (${event.total})`);
  });
}

function showMonsterAttack(overlay: MonsterCardOverlay, eventBus: EventBus): void {
  listen(eventBus, HeroKilled, (event) => {
    showAttackResult(overlay, event, "You were killed");
  });
  listen(eventBus, HeroSeriouslyWounded, (event) => {
    showAttackResult(overlay, event, "Serious wound");
  });
  listen(eventBus, HeroLightlyWounded, (event) => {
    showAttackResult(overlay, event, "Light wound");
  });
  listen(eventBus, HeroStunned, (event) => {
    showAttackResult(overlay, event, "You are stunned");
  });
  listen(eventBus, HeroUnharmed, (event) => {
    showAttackResult(overlay, event, "The monster missed you");
  });
}

function showAttackResult(
  overlay: MonsterCardOverlay,
  event: { heroTotal: number; total: number },
  words: string,
): void {
  const detail = {
    heroTotal: event.heroTotal,
    total: event.total,
    words,
  };
  const label = monsterAttackLabel(detail);
  overlay.showResult(label);
}

function rollWhenAttackClicked(
  host: HTMLElement,
  fight: HeroAttackMonster,
  dealer: MonsterCardDealer,
  characterClass: CharacterClass,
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
    fight.call({
      monsterName: card.monsterName,
      spaceIdentifier: card.spaceIdentifier,
      characterClass,
    });
  });
}
