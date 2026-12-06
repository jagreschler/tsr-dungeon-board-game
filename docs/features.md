# Features

- Board map — `src/board/dungeon-board.ts`, `src/rendering/generate-board.ts` — `src/rendering/generate-board.test.ts`
- Hero movement — `src/movement/list-spaces-a-hero-can-move-to.ts`, `src/dungeon-session.ts`, `src/rendering/play-overlay.ts` — `src/movement/list-spaces-a-hero-can-move-to.test.ts`
- Monster cards — `src/cards/monster-card-dealer.ts`, `src/cards/lookup-monster-card.ts` — `src/cards/monster-card-dealer.test.ts`, `src/cards/monster-encounter-clip.test.ts`
- Treasure cards — `src/cards/treasure-card-dealer.ts`, `src/cards/deck.ts` — `src/cards/treasure-card-dealer.test.ts`
- Players section — `src/rendering/players-panel.ts`, `src/dungeon-session.ts` — `src/rendering/players-panel-lists-each-player.test.ts`
- Monster fight — `src/combat/monster-fight.ts`, `src/combat/monster-attack.ts` — `src/combat/killing-a-monster-clears-the-room.test.ts`, `src/combat/light-wound-retreats-and-skips-a-turn.test.ts`
- Grave markers — `src/rendering/grave-markers.ts` — `src/rendering/killing-a-room-monster-shows-a-grave-marker.test.ts`, `src/rendering/cleared-room-shows-a-grave-marker-on-load.test.ts`
- Debug tools — `src/debug-tools/debug-tools.ts` — `src/debug-tools/debug-tools.test.ts`
- Room color tooltips — `src/board/describe-space.ts` — `src/board/describe-space.test.ts`
- Chamber labels — `src/rendering/append-chamber-label.ts` — `src/rendering/long-chamber-label.test.ts`
- Release tags — `.github/workflows/tag-version.yml`, `.github/workflows/pages.yml`, `scripts/release-version.ts`, `appVersion.ts` — `scripts/release-version.test.ts`, `scripts/pull-request-number.test.ts`
- Secret doors — `src/secret-doors/player-secret-doors.ts`, `src/turns/turn.ts` — `src/secret-doors/elf-finds-secret-door-on-four.test.ts`
