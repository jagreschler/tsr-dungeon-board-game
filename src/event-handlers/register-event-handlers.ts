import type { GameContext } from "../contexts/game-context.ts";
import { UsableSecretDoorsQuery } from "../queries/usable-secret-doors-query.ts";
import { ClaimVictoryListener } from "./claim-victory-listener.ts";
import { CageHeroListener } from "./cage-hero-listener.ts";
import { DiscoverNewTreasureListener } from "./discover-new-treasure-listener.ts";
import { EndTurnAfterBattleListener } from "./end-turn-after-battle-listener.ts";
import { ForgetSecretDoorsListener } from "./forget-secret-doors-listener.ts";
import { MarkRoomClearedListener } from "./mark-room-cleared-listener.ts";
import { ReclaimDroppedTreasureListener } from "./reclaim-dropped-treasure-listener.ts";
import { RespondToHeroAttackListener } from "./respond-to-hero-attack-listener.ts";
import { RetreatHeroToCorridorListener } from "./retreat-hero-to-corridor-listener.ts";
import { SendHeroToStartListener } from "./send-hero-to-start-listener.ts";
import { SkippedTurnListener } from "./skipped-turn-listener.ts";
import { StopAtUnfoundSecretDoor } from "./stop-at-unfound-secret-door.ts";
import { SaveHeroTreasureListener } from "./save-hero-treasure-listener.ts";
import { SaveTreasureDecksListener } from "./save-treasure-decks-listener.ts";
import { SaveMonsterInPlayListener } from "./save-monster-in-play-listener.ts";
import { ResetDataStoresListener } from "./reset-data-stores-listener.ts";
import { TreasureDropListener } from "./treasure-drop-listener.ts";

export function registerEventHandlers(
  gameContext: GameContext,
  pieceIdentifier: string,
): void {
  const endTurnAfterBattleListener = new EndTurnAfterBattleListener(
    gameContext,
  );
  endTurnAfterBattleListener.listenForBattleConcluded();
  endTurnAfterBattleListener.listenForHeroCaged();
  const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
    gameContext,
  );
  reclaimDroppedTreasureListener.listenForMonsterKilled();
  const discoverNewTreasureListener = new DiscoverNewTreasureListener(
    gameContext,
  );
  discoverNewTreasureListener.listenForMonsterKilled();
  discoverNewTreasureListener.listenForHeroReleasedFromCage();
  const cageHeroListener = new CageHeroListener(gameContext);
  cageHeroListener.listenForHeroCaged();
  const markRoomClearedListener = new MarkRoomClearedListener(gameContext);
  markRoomClearedListener.listenForMonsterKilled();
  markRoomClearedListener.listenForHeroCaged();
  const respondToHeroAttackListener = new RespondToHeroAttackListener(
    gameContext,
  );
  respondToHeroAttackListener.listenForMonsterSurvived();
  const eventBus = gameContext.eventBus;
  const treasureDropListener = new TreasureDropListener(gameContext);
  treasureDropListener.listenForHeroHarmEvents();
  const saveHeroTreasureListener = new SaveHeroTreasureListener(gameContext);
  saveHeroTreasureListener.listenForTreasureEvents();
  const saveTreasureDecksListener = new SaveTreasureDecksListener(gameContext);
  saveTreasureDecksListener.listenForTreasureFound();
  const saveMonsterInPlayListener = new SaveMonsterInPlayListener(gameContext);
  saveMonsterInPlayListener.listenForMonsterCardEvents();
  const resetDataStoresListener = new ResetDataStoresListener(gameContext);
  resetDataStoresListener.listenForNewGameStarted();
  const forgetSecretDoorsListener = new ForgetSecretDoorsListener(gameContext);
  forgetSecretDoorsListener.listenForHeroKilled(eventBus, pieceIdentifier);
  const skippedTurn = new SkippedTurnListener(gameContext);
  skippedTurn.listenForHeroLightlyWounded();
  skippedTurn.listenForHeroCaged();
  const stopAtUnfoundSecretDoor = new StopAtUnfoundSecretDoor(gameContext);
  stopAtUnfoundSecretDoor.listenForHeroMoved();
  const claimVictoryListener = new ClaimVictoryListener(gameContext);
  claimVictoryListener.listenForHeroMoved();
  const sendHeroToStartListener = new SendHeroToStartListener(gameContext);
  sendHeroToStartListener.listenForHeroDefeatEvents(
    eventBus,
    pieceIdentifier,
  );
  const retreatHeroToCorridorListener = new RetreatHeroToCorridorListener(
    gameContext,
  );
  retreatHeroToCorridorListener.listenForHeroLightlyWounded(
    eventBus,
    pieceIdentifier,
    () => {
      const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);
      return usableSecretDoorsQuery.call(pieceIdentifier);
    },
  );
}
