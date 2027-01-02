# Win the game

A hero wins when they finish a move on Start holding at least their class's gold: Elf 10,000, Hero 10,000, Superhero 20,000, Wizard 30,000. The gold is the hero's treasure total. The win overlay says who won and with how much gold. New game still works.

`HeroMoved` runs `ClaimVictory`. That command asks `HeroHasWonQuery`. A win publishes `GameWon`. The overlay hears that event.

## Files

- `src/catalogs/winning-gold.ts` holds the gold target for each class.
- `src/queries/hero-has-won-query.ts` is true when the hero is on Start with enough gold.
- `src/commands/claim-victory.ts` publishes `GameWon` when that query is true.
- `src/events/game-won.ts` is that event.
- `src/event-handlers/claim-victory-listener.ts` hears `HeroMoved` and runs the command.
- `src/rendering/win-overlay.ts` shows the win message.
- `src/event-handlers/register-event-handlers.ts` turns the listener on.
- `src/main.ts` mounts the overlay.
