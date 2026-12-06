# Features

- Board map — `src/board/dungeon-board.ts`, `src/board/room-type.ts`, `src/rendering/generate-board.ts`, `src/events/board-drawing.ts`, `src/events/board-drawn.ts` — `src/rendering/generate-board.test.ts`
- Hero movement — `src/movement/list-spaces-a-hero-can-move-to.ts`, `src/dungeon-session.ts`, `src/events/space-left.ts`, `src/events/play-changed.ts`, `src/events/room-entered.ts`, `src/events/overlay-drawn.ts` — `src/movement/list-spaces-a-hero-can-move-to.test.ts`
- Monster cards — `src/cards/monster-card-dealer.ts`, `src/cards/lookup-monster-card.ts`, `src/events/listen.ts`, `src/events/monster-card-drawn.ts`, `src/events/card-revealed.ts` — `src/cards/monster-card-dealer.test.ts`, `src/events/listen-hands-the-typed-event.test.ts`, `src/cards/monster-encounter-clip.test.ts`
- Treasure cards — `src/cards/treasure-card-dealer.ts`, `src/cards/dropped-treasure.ts`, `src/events/listen.ts`, `src/events/treasure-found.ts`, `src/events/treasure-dropped.ts`, `src/events/treasure-reclaimed.ts` — `src/cards/treasure-card-dealer.test.ts`, `src/cards/room-kill-publishes-reclaimed-then-found.test.ts`
- Players section — `src/rendering/players-panel.ts`, `src/dungeon-session.ts` — `src/rendering/players-panel-lists-each-player.test.ts`
- Monster fight — `src/combat/monster-fight.ts`, `src/combat/monster-attack.ts`, `src/combat/treasure-drop.ts`, `src/events/listen.ts`, `src/events/monster-killed.ts`, `src/events/monster-attacked.ts`, `src/events/room-cleared.ts`, `src/events/turn-began.ts`, `src/events/turn-ended.ts` — `src/combat/killing-a-monster-clears-the-room.test.ts`, `src/combat/serious-wound-drops-the-cheapest-half.test.ts`
- Grave markers — `src/rendering/grave-markers.ts`, `src/events/room-cleared.ts` — `src/rendering/killing-a-room-monster-shows-a-grave-marker.test.ts`, `src/rendering/cleared-room-shows-a-grave-marker-on-load.test.ts`
- Debug tools — `src/debug-tools/debug-tools.ts`, `src/events/reference-image-loaded.ts` — `src/debug-tools/debug-tools.test.ts`
- Room color tooltips — `src/board/describe-space.ts` — `src/board/describe-space.test.ts`
- Chamber labels — `src/rendering/append-chamber-label.ts` — `src/rendering/long-chamber-label.test.ts`
- Release tags — `.github/workflows/tag-version.yml`, `.github/workflows/pages.yml`, `scripts/release-version.ts`, `appVersion.ts` — `scripts/release-version.test.ts`, `scripts/pull-request-number.test.ts`
- Secret doors — `src/secret-doors/player-secret-doors.ts`, `src/secret-doors/found-secret-door-marks.ts`, `src/secret-doors/secret-door-search-panel.ts`, `src/turns/turn.ts`, `src/events/listen.ts`, `src/events/secret-door-found.ts` — `src/secret-doors/elf-finds-secret-door-on-four.test.ts`
