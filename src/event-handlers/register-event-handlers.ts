import { TreasureDrop } from "../commands/treasure-drop.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { UsableSecretDoorsQuery } from "../queries/usable-secret-doors-query.ts";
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
import { TreasureDropListener } from "./treasure-drop-listener.ts";

export function registerEventHandlers(
  gameContext: GameContext,
  session: EventTarget,
  pieceIdentifier: string,
): void {
  const endTurnAfterBattleListener = new EndTurnAfterBattleListener(
    gameContext,
  );
  endTurnAfterBattleListener.listenForBattleConcluded();
  const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
    gameContext,
  );
  reclaimDroppedTreasureListener.listenForMonsterKilled();
  const discoverNewTreasureListener = new DiscoverNewTreasureListener(
    gameContext,
  );
  discoverNewTreasureListener.listenForMonsterKilled();
  const markRoomClearedListener = new MarkRoomClearedListener(gameContext);
  markRoomClearedListener.listenForMonsterKilled();
  const respondToHeroAttackListener = new RespondToHeroAttackListener(
    gameContext,
  );
  respondToHeroAttackListener.listenForMonsterSurvived();
  const eventBus = gameContext.eventBus;
  const treasureDrop = new TreasureDrop(
    gameContext.heroTreasure,
    gameContext.droppedTreasure,
    eventBus,
  );
  const treasureDrops = new TreasureDropListener(treasureDrop, eventBus);
  treasureDrops.listenForHeroHarmEvents();
  const forgetSecretDoorsListener = new ForgetSecretDoorsListener(gameContext);
  forgetSecretDoorsListener.listenForHeroKilled(eventBus, pieceIdentifier);
  const skippedTurn = new SkippedTurnListener(gameContext);
  skippedTurn.listenForHeroLightlyWounded();
  const stopAtUnfoundSecretDoor = new StopAtUnfoundSecretDoor(gameContext);
  stopAtUnfoundSecretDoor.listenForHeroMoved(session);
  const sendHeroToStartListener = new SendHeroToStartListener(gameContext);
  sendHeroToStartListener.listenForHeroDefeatEvents(
    eventBus,
    session,
    pieceIdentifier,
  );
  const retreatHeroToCorridorListener = new RetreatHeroToCorridorListener(
    gameContext,
  );
  retreatHeroToCorridorListener.listenForHeroLightlyWounded(
    eventBus,
    session,
    pieceIdentifier,
    () => {
      const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);
      return usableSecretDoorsQuery.call(pieceIdentifier);
    },
  );
}
