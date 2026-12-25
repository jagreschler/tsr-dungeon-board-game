# New game

A New game button sits under the board. Clicking it asks first. Keep playing leaves the saved game alone. Start over publishes `NewGameStarted`. `ResetDataStoresListener` then erases this game's own saved keys and publishes `DataStoresReset`. `ReloadPageListener` hears that second event and reloads the page, so the usual startup code builds a fresh game. Other sites on the same web address keep their storage.

## Files

- `src/rendering/new-game-panel.ts` draws the button and the question.
- `src/commands/start-new-game.ts` publishes `NewGameStarted`.
- `src/events/new-game-started.ts` is that event.
- `src/event-handlers/reset-data-stores-listener.ts` hears `NewGameStarted` and runs `ResetDataStores`.
- `src/commands/reset-data-stores.ts` erases the saved game and publishes `DataStoresReset`.
- `src/events/data-stores-reset.ts` is that second event.
- `src/event-handlers/reload-page-listener.ts` reloads the page when it hears `DataStoresReset`.
- `src/repositories/saved-game-repository.ts` lists the keys and removes them.
- `src/event-handlers/register-event-handlers.ts` turns the reset listener on.
- `src/main.ts` mounts the panel after the board and turns the reload listener on.
