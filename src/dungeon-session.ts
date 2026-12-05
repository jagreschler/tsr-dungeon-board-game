import type { Board } from "./board/board.ts";
import { findSpace } from "./board/find-space.ts";
import { isOccupiedLevel1Room } from "./board/is-occupied-level-1-room.ts";
import {
  EVENT_ROOM_ENTERED,
  type RoomEnteredDetail,
} from "./board/room-type.ts";
import type { BoardLayout } from "./board/space-placement.ts";
import {
  MonsterDeck,
  shuffledLevel1MonsterDeck,
} from "./cards/monster-deck.ts";
import { ClearedRooms } from "./combat/cleared-rooms.ts";
import {
  listenForResolvedFight,
  MonsterFight,
} from "./combat/monster-fight.ts";
import { mountMonsterFight } from "./combat/mount-monster-fight.ts";
import { GenerateBoard } from "./rendering/generate-board.ts";
import { GenerateHeroPiece } from "./rendering/generate-hero-piece.ts";
import { GenerateMoveHighlights } from "./rendering/generate-move-highlights.ts";
import type { SecretDoor } from "./movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { listMoveStepCounts } from "./movement/list-spaces-a-hero-can-move-to.ts";
import {
  EVENT_SPACE_LEFT,
  type SpaceLeftDetail,
} from "./movement/space-left.ts";
import { placePieceOnSpace, type Piece } from "./pieces/piece.ts";
import { SVG_NAMESPACE } from "./rendering/svg-namespace.ts";
import type { CharacterClass } from "./secret-doors/character-class.ts";
import { FairDie, type Die } from "./secret-doors/die.ts";
import type { DoorStore } from "./secret-doors/found-secret-door-save.ts";
import { PlayerSecretDoors } from "./secret-doors/player-secret-doors.ts";
import {
  searchSecretDoor,
  unfoundSecretDoorsBeside,
} from "./secret-doors/secret-door-search.ts";
import {
  EVENT_SECRET_DOOR_FOUND,
  EVENT_SECRET_DOOR_SEARCH_FAILED,
  type SecretDoorRolledDetail,
} from "./secret-doors/secret-door-events.ts";
import { Turn } from "./turns/turn.ts";

export const EVENT_OVERLAY_DRAWN = "OverlayDrawn";

export type OverlayDrawnDetail = {
  svg: SVGSVGElement;
  overlay: SVGGElement;
  board: Board;
  layout: BoardLayout;
  stepCounts: ReadonlyMap<string, number>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

export class DungeonSession extends EventTarget {
  private piece: Piece;
  private overlay: SVGGElement | undefined;
  private readonly monsterDeck: MonsterDeck;
  private readonly characterClass: CharacterClass;
  private readonly die: Die;
  private readonly secretDoors: PlayerSecretDoors;
  private readonly turn: Turn;
  private readonly fight: MonsterFight;
  private readonly clearedRooms: ClearedRooms;

  constructor(
    private readonly board: Board,
    private readonly layout: BoardLayout,
    piece: Piece,
    options: {
      monsterDeck?: MonsterDeck;
      foundSecretDoors?: readonly SecretDoor[];
      characterClass?: CharacterClass;
      die?: Die;
      doorStore?: DoorStore;
    } = {},
  ) {
    super();
    this.monsterDeck = options.monsterDeck ?? shuffledLevel1MonsterDeck();
    this.characterClass = options.characterClass ?? "hero";
    this.die = options.die ?? new FairDie();
    this.secretDoors = PlayerSecretDoors.open(piece.identifier, {
      doorStore: options.doorStore,
      foundSecretDoors: options.foundSecretDoors,
    });
    this.turn = new Turn(this);
    this.secretDoors.listen(this);
    if (this.secretDoors.hasSearchedThisTurn()) {
      this.turn.end();
    }
    this.fight = new MonsterFight(this.characterClass, this.die);
    this.fight.listenForTurnBegan(this);
    this.clearedRooms = new ClearedRooms();
    this.clearedRooms.listenForMonsterKilled(this.fight);
    listenForResolvedFight(this.fight, () => {
      this.finishTurnAfterFight();
    });
    this.piece = placePieceOnSpace(piece, piece.spaceIdentifier);
  }

  element(): SVGSVGElement {
    const svg = new GenerateBoard(this.board, this.layout).svg();
    const overlay = document.createElementNS(SVG_NAMESPACE, "g");
    overlay.setAttribute("data-play-overlay", "true");
    svg.append(overlay);
    this.overlay = overlay;
    this.drawOverlay();
    mountMonsterFight({
      session: this,
      host: overlayHost(svg),
      deck: this.monsterDeck,
      fight: this.fight,
    });
    return svg;
  }

  private drawOverlay(): void {
    if (this.overlay === undefined) {
      return;
    }

    const stepCounts = this.turn.hasEnded()
      ? new Map<string, number>()
      : listMoveStepCounts(
          this.board,
          this.piece.spaceIdentifier,
          this.secretDoors.usable(),
          [],
          this.clearedRooms.spaceIdentifiers(),
        );
    const highlights = new GenerateMoveHighlights(
      this.board,
      this.layout,
      new Set(stepCounts.keys()),
    ).element();
    highlights.addEventListener("click", (event) => {
      this.onHighlightClick(event);
    });

    this.overlay.replaceChildren(
      highlights,
      new GenerateHeroPiece(this.piece, this.layout).element(),
    );
    this.publishOverlayDrawn(stepCounts);
  }

  private publishOverlayDrawn(
    stepCounts: ReadonlyMap<string, number>,
  ): void {
    if (this.overlay === undefined) {
      return;
    }

    const svg = this.overlay.ownerSVGElement;
    if ((svg instanceof SVGSVGElement) === false) {
      return;
    }

    this.dispatchEvent(
      new CustomEvent<OverlayDrawnDetail>(EVENT_OVERLAY_DRAWN, {
        detail: {
          svg,
          overlay: this.overlay,
          board: this.board,
          layout: this.layout,
          stepCounts,
          playerIdentifier: this.piece.identifier,
          secretDoorsToSearch: unfoundSecretDoorsBeside(
            this.board,
            this.secretDoors,
            this.piece.spaceIdentifier,
          ),
          foundSecretDoors: this.secretDoors.known(),
          turnHasEnded: this.turn.hasEnded(),
        },
      }),
    );
  }

  private onHighlightClick(event: Event): void {
    const target = event.target;
    if ((target instanceof Element) === false) {
      return;
    }

    const highlight = target.closest("[data-move-highlight]");
    const spaceIdentifier = highlight?.getAttribute("data-move-highlight");
    if (spaceIdentifier === null || spaceIdentifier === undefined) {
      return;
    }

    const previousSpaceIdentifier = this.piece.spaceIdentifier;
    this.piece = placePieceOnSpace(this.piece, spaceIdentifier);
    const left: SpaceLeftDetail = { spaceIdentifier: previousSpaceIdentifier };
    this.dispatchEvent(
      new CustomEvent<SpaceLeftDetail>(EVENT_SPACE_LEFT, { detail: left }),
    );
    const beside = unfoundSecretDoorsBeside(
      this.board,
      this.secretDoors,
      spaceIdentifier,
    );
    if (beside.length > 0) {
      this.turn.end();
    }
    this.drawOverlay();
    this.publishMonsterRoomIfNeeded(spaceIdentifier);
  }

  searchForSecretDoor(door: SecretDoor): void {
    const result = searchSecretDoor({
      board: this.board,
      characterClass: this.characterClass,
      die: this.die,
      doors: this.secretDoors,
      spaceIdentifier: this.piece.spaceIdentifier,
      door,
    });
    if (result === undefined) {
      return;
    }

    this.turn.end();
    const detail: SecretDoorRolledDetail = {
      playerIdentifier: this.piece.identifier,
      roll: result.roll,
      fromSpaceIdentifier: result.door.fromSpaceIdentifier,
      toSpaceIdentifier: result.door.toSpaceIdentifier,
    };
    this.dispatchEvent(
      new CustomEvent<SecretDoorRolledDetail>(secretDoorEventName(result.found), {
        detail,
      }),
    );
    this.drawOverlay();
  }

  beginNextTurn(): void {
    this.turn.begin();
    this.drawOverlay();
  }

  private publishMonsterRoomIfNeeded(spaceIdentifier: string): void {
    const space = findSpace(this.board, spaceIdentifier);
    if (isOccupiedLevel1Room(space) === false) {
      return;
    }
    if (this.clearedRooms.has(spaceIdentifier)) {
      return;
    }

    const detail: RoomEnteredDetail = {
      roomType: "monster",
      spaceIdentifier,
    };
    this.dispatchEvent(
      new CustomEvent<RoomEnteredDetail>(EVENT_ROOM_ENTERED, { detail }),
    );
  }

  private finishTurnAfterFight(): void {
    this.turn.end();
    this.drawOverlay();
  }
}

function secretDoorEventName(found: boolean): string {
  if (found) {
    return EVENT_SECRET_DOOR_FOUND;
  }
  return EVENT_SECRET_DOOR_SEARCH_FAILED;
}

function overlayHost(svg: SVGSVGElement): HTMLElement {
  const app = svg.closest("#app");
  if (app instanceof HTMLElement) {
    return app;
  }

  return svg.parentElement ?? document.body;
}
