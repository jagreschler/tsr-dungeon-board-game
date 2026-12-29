# Design patterns

Each heading is a shape this game already uses. Open the files and follow that shape.

## Command

A command changes the game. It does one action, then it stops.

`src/commands/mark-room-cleared.ts` marks a room cleared and publishes `RoomCleared` (`src/events/room-cleared.ts`). `src/commands/attack-hero.ts` rolls the monster's strike. `src/commands/begin-turn.ts` saves a new turn and publishes `TurnBegan` (`src/events/turn-began.ts`). When the hero must skip, that command saves a turn that is already over and publishes nothing.

A command class takes the game context in `src/contexts/game-context.ts` and runs with one method. `MarkRoomCleared` uses `call`. `AttackHero` uses `call`. `BeginTurn` uses `call`. `src/commands/move-hero-to.ts` is a function that does the same job: it moves the hero, and it publishes `RoomEntered` (`src/events/room-entered.ts`) for an uncleared Level 1 or Level 2 room.

## Query

A query reads the game and answers a question.

`src/queries/spaces-a-hero-can-move-to-query.ts` is `SpacesAHeroCanMoveToQuery`. Its `call` lists the step counts for one move. `src/queries/piece-location-query.ts` is `PieceLocationQuery`. Its `call` reads the saved space for one piece. `src/queries/adjacent-secret-doors-query.ts` is `AdjacentSecretDoorsQuery`. Its `call` lists the secret doors beside one space. `src/queries/saved-monster-in-play-query.ts` is `SavedMonsterInPlayQuery`. Its `call` returns the saved monster only when the hero is still standing in that monster's space.

## Event bus

The bus is a shared announcer. One part of the game says what already happened. Listeners hear that. The name is past tense, so `MonsterKilled` means the kill already happened.

`src/events/event-bus.ts` is the bus. `publish` sends an event. `src/events/listen.ts` is how code hears one event class.

`src/commands/hero-attack-monster.ts` publishes `MonsterKilled` (`src/events/monster-killed.ts`) on the bus when the hero's roll is high enough. `src/commands/change-piece-location.ts` publishes `HeroMoved` (`src/events/hero-moved.ts`) on the bus. `src/commands/end-turn.ts` publishes `TurnEnded` (`src/events/turn-ended.ts`) on the event bus.

## Event listener

A listener is thin. It hears one event and calls a command. The command holds the rules.

`src/event-handlers/mark-room-cleared-listener.ts` hears `MonsterKilled` and calls `MarkRoomCleared`. `src/event-handlers/end-turn-after-battle-listener.ts` hears `BattleConcluded` (`src/events/battle-concluded.ts`) and calls `EndTurn`. `src/event-handlers/skipped-turn-listener.ts` hears `HeroLightlyWounded` (`src/events/hero-lightly-wounded.ts`) and calls `SkipNextTurn`.

`src/event-handlers/register-event-handlers.ts` turns these listeners on when the game starts. `src/event-handlers/stop-at-unfound-secret-door.ts` hears `HeroMoved` and calls `StopAtSecretDoor`.

`src/event-handlers/reload-page-listener.ts` is `ReloadPageListener`, a listener that is handed its side effect, so tests never reload a real page.

## Repository

A repository loads and saves one kind of fact. The storage key and the saved text stay in that file.

`src/repositories/board-position-repository.ts` saves where each piece stands, under `board.positions`. `src/repositories/turn-repository.ts` saves the current turn, under `dungeon.turn`. `src/repositories/cleared-room-repository.ts` saves cleared rooms. `src/repositories/dropped-treasure-repository.ts` saves cards left in a space. `src/repositories/hero-treasure-repository.ts` saves the cards the hero holds, under `dungeon.hero-treasure`. `src/repositories/monster-in-play-repository.ts` saves the monster the hero is facing, under `dungeon.monster-in-play`. `src/repositories/secret-door-discoverers-repository.ts` saves who found which secret doors.

`src/open-dungeon.ts` passes the browser's `localStorage` for a real game. `src/repositories/memory-store.ts` keeps those same saves in memory when no browser store is passed in. Saved text that cannot be read comes back empty.

## Factory

A factory builds the object. The caller asks for a result, and the factory picks the class.

`src/factories/hero-attacked-event-factory.ts` reads the monster's dice total and builds one wound event. The five events are `src/events/hero-killed.ts`, `src/events/hero-seriously-wounded.ts`, `src/events/hero-lightly-wounded.ts`, `src/events/hero-stunned.ts`, and `src/events/hero-unharmed.ts`. `src/commands/attack-hero.ts` asks the factory for that event. `src/factories/treasure-decks-factory.ts` is `createTreasureDecks`. It builds the six treasure decks from the saved cards, or shuffles new decks when nothing valid is saved. `src/factories/monster-decks-factory.ts` is `createMonsterDecks`. It shuffles the Level 1 and Level 2 monster decks and leaves Levels 3 to 6 empty.

`src/factories/prepare-dungeon-session.ts` builds the session at startup: the decks, the stores, and the commands. `src/event-handlers/register-event-handlers.ts` turns the listeners on.

## Model

A model holds the game's data.

`src/models/turn.ts` remembers whether this turn has ended, whether the player searched, and which secret doors were found this turn. `src/models/piece.ts` is who, what kind, and which space. `src/models/seated-player.ts` is the class, the treasure, and how many turns to skip. `src/models/secret-door.ts` is the two spaces a secret door joins.
