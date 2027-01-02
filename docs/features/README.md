# Feature notes

One short file per feature. It says what the player can do, which files do the work, and how those pieces connect. Edit it by hand in the same change that updates the feature.

- [Board map](board-map.md) — the 1981 board as spaces, links, doors, and one SVG.
- [Hero movement](hero-movement.md) — the Hero, the five-space glow, and a click that moves.
- [Monster cards](monster-cards.md) — a Level 1 draw, lookup by card name, and the encounter clip.
- [Monster fight](monster-fight.md) — a mandatory 2d6 roll, a cleared room, the card that stays on a miss, and treasure dropped when the monster strikes back.
- [Treasure cards](treasure-cards.md) — one card from the room's level when that room's monster is killed, plus any cards dropped in that space.
- [Players section](players-section.md) — each player's class, gold, and treasure cards.
- [Grave markers](grave-markers.md) — a brown stone on each room whose monster has been killed.
- [Debug tools](debug-tools.md) — `DebugMode`, `isDev`, and the dev-only map and card previews.
- [Release tags](release-tags.md) — a version tag and GitHub Release for every merge to main.
- [Secret doors](secret-doors.md) — a die roll at the end of the turn, remembered for that player.
- [Win the game](win-the-game.md) — return to Start with the gold your class needs.
- [New game](new-game.md) — ask first, erase this game's save, and reload a fresh game.
