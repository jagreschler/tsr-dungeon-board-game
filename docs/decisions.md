# Decisions

Short log of choices for this project.

## 2026-11-10 — Vite, TypeScript, and Vitest

The site is a static browser page, the same kind of app as Afterlight. This repo uses that project's setup: Vite, plain TypeScript, and Vitest, with Node 22. There is no UI framework and no server. CI typechecks, runs the tests, and also runs the production build. Afterlight's CI stops after the tests.

## 2026-11-10 — GitHub Pages base path

The built site is a GitHub Pages project site at `/tsr-dungeon-board-game/`. Vite's `base` is that path so asset URLs resolve under the project path instead of the domain root.

## 2026-11-10 — Pages source still needs a manual setting

The deploy workflow publishes on push to `main`, but it cannot turn Pages on. The owner still has to open the repository settings, choose Pages, and set Source to GitHub Actions. That setting is not changed here.

## 2026-11-10 — 1981 TSR edition

The game follows the 1981 TSR edition. The classes are Superhero, Hero, Elf, and Wizard, and the card list is that edition's. Later Wizards of the Coast wording, including the 2012 classes and the Great Hall, is not the rule set.

## 2026-11-10 — One module reads the version

The version lives in `package.json`. `appVersion.ts` is the only module that reads it. The Vite config and the Vitest config both import that module, so the two configs cannot drift.

## 2026-11-10 — A version tag opens a GitHub Release

GitHub has no built-in setting to create a release when a tag is pushed. Pushing a `v` tag, such as `v0.1.0`, runs a workflow that creates a GitHub Release with auto-generated notes. No tag is created until a version is ready to release.

## DUN-2 — Board as typed data, Level 1 first (10 Nov 2026)

The 1981 board is captured as plain TypeScript objects in `src/board/`, not as
drawn UI. Spaces, doorways, and adjacencies are data. Future turns can walk
that graph without scraping the DOM.

Level 1 (gold) is first because it holds the Main Staircase (start) and the
Main Gallery (the safe chamber). Every game begins there, so the graph has to
be right before later levels can attach.

Jason decided on 9 Nov 2026 that Level 5 has **4 chambers**, not 2. Zenopus
Archives' inventory table lists 2 chambers on Level 5 and 11 chambers in
total. Counting the named chambers on the 1975/1981 layout (Main Gallery,
Kitchen, Council Room, Armory, Crypt, Storeroom, Torture Chamber, King's
Library, King's Treasure Room, Queen's Treasure Room, Queen's Treasure Room
Annex, Wizard's Laboratory, Wizard's Treasure Room) gives 13. With Level 1
having 1 chamber and Levels 2–4 and 6 having 2 each, Level 5 must have 4 to
match those names. Later PRs should use 4 chambers on Level 5.

Room identifiers on Level 1 are stable position ids (`level-1-room-north`,
and so on). The 1981 board does not print names on those gold rooms, so this
PR does not invent any.

### TODOs (unreadability, not guesses)

- **Inner-ring gold vs orange/green.** On the 1981 photo the rooms around
  Start read orange or green under warm light; on the 1975 photo some of the
  same rectangles read tan. The fan line drawing shows nine inner-ring rooms
  around the Main Staircase. This PR treats that inner ring as the nine
  Level 1 rooms. Confirm each fill against a flatter 1981 scan when one is
  available.
- **Corridor square counts.** Flagstone squares on the long west spoke and
  on corridors that leave Level 1 toward Crypt / Torture Chamber / King's
  Library are too small to census from the attached photos. Only the inner
  spokes needed to reach the nine rooms are in the data. Outer squares are
  omitted until they can be counted on a higher-resolution board.
- **Stair destinations.** The 1981 rules sheet diagram labels stairs near
  the Main Gallery as going down to Level 4. Rounded stair spaces on the
  west and southwest spokes are recorded with `destinationLevel: 4`. Other
  rounded stairs on Level 1 corridors are not in this PR; their destinations
  were not readable.
- **Secret doors.** The fan line drawing marks `S` on the west hall, the
  southwest cluster, and east of Start. The 1981 photo's left third is
  covered by the rules sheet, and dashed white secret doors are hard to
  see at this resolution. The three secret doors in data follow that
  drawing and still need a photo check.
- **Main Staircase vs Main Gallery.** Both labels sit on the central circle.
  This PR models them as two adjacent spaces (start vs safe chamber) so later
  rules can treat "return to Start" and "no monsters in the Main Gallery"
  separately. Confirm whether a pawn occupies one circle or two.

## DUN-2 — Door kind lives on the connection (10 Nov 2026)

Doorways used to be a second list beside connections. Secret doors then
either copied an open hallway (so a hero walked through without finding
them) or had no hallway at all (so they could never be used). Each link
between two spaces is now one connection whose kind is open, door, or
secret door. Movement reads that kind: a secret door is closed until the
party has found it. The old "connections are always symmetric" check went
away because `buildBoard` already writes the reverse link. Unused
`isLevel`, `MINIMUM_LEVEL`, and `MAXIMUM_LEVEL` were deleted; the `Level`
type stays because spaces still use it.

## DUN-5-1 — Traced space records (10 Nov 2026)

The 1981 board will be one list of traced spaces, not a Level 1 sketch.
This slice adds the record types, a four-point box outline helper, and
`printedName` on `Space` so later slices can name the Main Staircase and
the named chambers. The trace list starts empty.

## DUN-5-2 — Start, stairs, and named chambers (10 Nov 2026)

The 1981 board names 13 chambers plus the Main Staircase. This slice adds
those traces so later rooms and corridors can attach to real identifiers.
The Main Staircase is the start. The Main Gallery is safe.

## DUN-5-3 — Numbered rooms by zone (10 Nov 2026)

Numbered rooms fill the six color zones. Counts follow the 1981 board:
9, 9, 16, 18, 16, and 12. Named chambers stay on their own traces.

## DUN-5-4 — Corridor traces (10 Nov 2026)

Corridors fill the halls between rooms. This slice adds 353 corridor
traces so later connections can name both ends.

## DUN-5-5 — Open hallway connections (10 Nov 2026)

Open hallways join the traces into one board. The old Level 1 sketch
files go away. A hero can already walk the Main Staircase into the Main
Gallery. Doors and secret doors come next.

## DUN-5-6 — Doors and secret doors (10 Nov 2026)

Ordinary doors join rooms to halls. Secret doors block a hero until the
party has found them. Connection kind still lives on the link, not on
the space.

## DUN-5-7 — Draw the traced board (10 Nov 2026)

The app now draws one SVG of the whole 1981 board. Rooms and chambers
use four-point box outlines until the next slice traces real walls.
`main.ts` only mounts the title and that SVG.

## DUN-5-8 — Real wall outlines (10 Nov 2026)

Named chambers and numbered rooms now use traced wall polygons instead
of four-point boxes. Corridors stay as boxes. The GenerateBoard outline
test still requires at least four points, and the drawn rooms follow
the 1981 walls.

## DUN-5-8 — Guard wall outlines with a reference test (10 Nov 2026)

Chamber and room wall outlines are hand-traced numbers, so this test
keeps a snapshot of every outline and fails by name if any coordinate
changes. An intentional retrace updates the snapshot on purpose with
`npx vitest run -u`. The same test checks that each outline has at
least three points, every point sits inside the 2200×1702 reference
  tracing image, and the outline stays close to that space's traced box.
The four earlier tests were dropped only to match PR 4 byte-for-byte,
and they still guard the room counts, corridor count, named chambers,
and trace basics.

## DUN-5 — One flat board and tracing sources (10 Nov 2026)

The 1981 board is one flat map, not six stacked floors. The game draws
that single map. `level` on each space is only the colored zone (1–6) the
rules use for monster/treasure decks and hero depth limits. File names,
exports, tests, the SVG label, and new docs headings say "board" / "dungeon
board", not "Level 1". Unnamed rooms dropped the `level-1-room-*` ids
(`room-north`, `room-east`, and so on).

The start space is the **Main Staircase**. The safe chamber is the **Main
Gallery**. Classes stay Superhero, Hero, Elf, and Wizard. A scan of this
branch found no 2012 terms (Great Hall, Fighter, Rogue, Cleric) in code to
rename; tests now reject "Great Hall" in the UI and printed names.

Traced from (downloaded to `/tmp` only; not committed — the photos are
copyrighted):

- Fan-made line drawing of the classic board, rotated 90° clockwise, for
  corridor squares, room outlines, and `S` secret-door marks
- Wayne's Books 1975 photo for printed chamber names and overall geometry
- BGG pic950059 for zooming labels and doors
- BGG pic756723 (1981 board, left third covered) for zone colors: gold,
  green, orange, magenta, red, blue

Room counts per zone follow Zenopus's treasure-card / room inventory
(9 / 9 / 16 / 18 / 16 / 12) plus Jason's 13 named chambers with **4 on
level 5**.

## DUN-6 — Doors sit on the room wall, not the staircase (10 Nov 2026)

Four gold rooms around the Main Staircase had their doors wired straight
to Start, so the door dots sat on the circle. Each of those doors now
opens onto the short corridor stub in front of the room; the stub stays
an open step from the staircase, so a hero can still reach every gold
room from Start without finding a secret door. Ordinary door markers are
drawn on the room wall that faces the neighbor, not halfway between
space centers. Secret doors stay hidden until found.

## DUN-7 — A Hero piece sits on the Main Staircase (10 Nov 2026)

A piece is a small game-agnostic record: who it is, what kind of piece
it is, and which space it sits on. That shape can later hold Clue pawns
as easily as Dungeon! classes. This slice adds one piece, the 1981
Hero, on the Main Staircase when the board loads, and draws it as a
token at that space's center. There is no movement yet.

## DUN-9 — The Hero may move up to five spaces (10 Nov 2026)

A pawn moves 0 to 5 spaces on a turn; dice are not used for movement.
Each corridor, stair, room, or chamber counts as one space. Doors and
secret doors do not add a space. Secret doors stay blocked until found
(nothing is found yet). Entering a room or any chamber other than the
Main Gallery ends the move there. The Main Staircase and Main Gallery
can be walked through. Pawns may not land on another pawn except at
Start or in a chamber.

The search itself is game-agnostic: a board graph, a start space, a
step limit, and rules for blocked and stopping spaces. Dungeon! passes
those rules in. Reachable spaces (1 to 5 steps away) glow green. Clicking
a glow moves the Hero and the glow recomputes. No turns, dice, or
monsters yet.

## DUN-9 — One class per kind of move highlight (10 Nov 2026)

The green glow used three shapes in one function: a circle for the Main
Staircase, a polygon for traced walls, and a box for corridors. Each
shape is now its own small Generate class, and they share the glow
paint. That is easier to read and easier to extend if another highlight
shape shows up later. The board still looks the same.

## DUN-9 — DungeonSession, not PlayDungeon (10 Nov 2026)

The class that holds the live board, Hero, and glow was named
`PlayDungeon`. Class names for nouns must not use words that can also
be verbs, and "Play" is a verb. It is now `DungeonSession`. The glow
and the click-to-move behavior are unchanged.

## DUN-8 — Source files live in a few named folders (10 Nov 2026)

The `src/` root had become a flat pile of drawing, movement, and piece
files next to `main.ts`. They now sit in folders by what they are:

- `src/board/` — the board graph, spaces, and layout
- `src/board/map-data/` — traced map data, grouped by kind (corridors,
  rooms, open links, door links, secret-door links, chambers, outlines).
  `dungeon-traces.ts` and `board-links.ts` stay at the map-data root
  because they gather those groups
- `src/rendering/` — Generate classes and SVG helpers that draw the board
- `src/movement/` — which spaces a hero can step to, reachability, and
  the 1981 move rules
- `src/pieces/` — the generic piece record and the Hero

`main.ts`, `dungeon-session.ts`, and `style.css` stay at the root.
Pieces, movement, and rendering stay reusable for a later Clue game.
Nothing about how the game plays changed; only import paths moved.

## DUN-10 — Hover names for each space, and a local tracing overlay (11 Nov 2026)

Jason could not tell which numbered room was which. Every space now has an
SVG `<title>` so the browser shows a native tooltip on hover, like "Room 3-14,
level 3". Named chambers keep their printed name ("Storeroom, level 3"). The
green move glows carry the same title, because they sit on top of the spaces
and would otherwise hide the tooltip. `describeSpace` is the one function that
builds that sentence.

A local-only overlay of a fan-made line drawing of the classic board can be
toggled with the B key during `npm run dev`, so traces can be checked against
the source image.
The PNG stays out of the repo: it is a reference copy, not for redistribution,
and this site is public. Drop it in gitignored `local-reference/` if you have
it. The overlay is off by default, does nothing if the file is missing, and
is stripped from the production build. Trace coordinates already match the
image pixels (0,0 origin, 2200×1702), so the overlay is drawn at that size
with no extra offset or scale.

The overlay's black ink disappeared against the near-black board floor, so a
solid gray `#808080` rectangle now sits under the PNG (same 2200×1702 box,
same B-key toggle). The green move glow also washed out the line art, so
while the overlay is on the board sets `data-reference-overlay-visible` and CSS
drops the glow fill to 0.1 alpha and the stroke to 1px. Turning the overlay
off restores the normal glow. The highlight shapes are not clipped to
corridor outlines; that idea is deferred.

## DUN-10 — Reference overlay, not a personal name (11 Nov 2026)

Jason asked to keep personal names out of the code. Files, functions, CSS
hooks, the local PNG filename, and these notes now say "reference overlay"
and "fan-made line drawing of the classic board". The tracing credit stays;
only the personal name went away. Nothing about how the overlay works
changed.

## DUN-10 — Lighter stone floor (11 Nov 2026)

The board floor was near-black `#1a1410`, which made gaps between spaces
hard to read as stone. It is now `#3a2e24`, a lighter brown that still
reads as dark stone. The SVG floor rect and the `.dungeon-board`
background use that same color. Chamber labels, door dots, and space ink
were left alone.

## Open: map data gaps (10 Nov 2026)

**Open — not resolved.** To do: find and fix any spaces, doors, or
connections missing from the map data compared to the 1981 reference
sources. The corridor-1116-162 case is fixed. Level 4 sure items from
the map-data audit are fixed (see the 11 Nov 2026 DUN-12 note below).
Keep looking for other missing squares, doors, and links; later levels
and the level 4 "likely" items are still open. Remaining cut-off spaces
are named in the DUN-13 reachability list, which should shrink as those
fixes land.

## DUN-11 — corridor-1116-162 continues south through a secret door (11 Nov 2026)

The magenta hall east of the Crypt used to dead-end at
`corridor-1116-162`. The fan line drawing (1:1 with the trace
coordinates) and the BGG board photo both show that run continuing
straight down: one more corridor square, a secret door drawn across the
hall, then one more square that joins `corridor-1124-318`.

Boxes measured from the line drawing:

- `corridor-1116-212` — level 4, x1095 y189 w43 h47 — open from
  `corridor-1116-162`
- `corridor-1124-272` — level 4, x1102 y252 w44 h41 — open into
  `corridor-1124-318`
- those two squares join with a `secretDoor` link, hidden until found

Secret-door data was only room-or-chamber to corridor before this, but
the link tuple and movement code already treat any two spaces the same
way, so this corridor-to-corridor door needed no extra handling. The
corridor count is now 355. Other map gaps stay open.

## DUN-12 — Level 4 sure map-data gaps (11 Nov 2026)

Jason asked to fix the map-data audit one color zone at a time, sure
items first. This slice is level 4 only. The corridor-1116-162 column
was already fixed on DUN-11 and is not repeated here. Every item was
checked against the 1:1 line drawing; none of the sure items had to be
dropped.

Under room-4-02 the vertical hall has S marks between
`corridor-1244-256`, `corridor-1244-318`, and `corridor-1244-381`. Those
two joins are secret doors now, not open halls. The drawing also shows
thick walls between `corridor-1296-313` and the upper and lower squares,
so the diagonal open links that skipped around the S marks are gone. The
real east-west join into `corridor-1244-318` stays open.

Also added, all as drawn:

- secret door: room-4-06 to corridor-887-972
- open: Torture Chamber to corridor-1155-1317
- doors: room-4-09 to corridor-949-1298, room-4-10 to
  corridor-1122-1246, room-4-12 to corridor-815-1426, room-4-13 to
  corridor-889-1441, room-4-14 to corridor-1300-1523, room-4-17 to
  corridor-713-1517, room-4-18 to corridor-2044-1485

Level 4 "likely" items (folded squares, room-to-room gray gaps, the
room-4-07 / room-4-08 secret marks) stay for a later pass.

## DUN-12 — Map-gap tests live in one file (11 Nov 2026)

Map-gap checks now sit together in `src/board/map-gaps.test.ts`, one
describe block per fix, so they do not scatter into one file per level.

## DUN-12 — Drop the hard-coded level 4 pair checks (11 Nov 2026)

The level 4 sure-gap tests named each from/to pair in code. Those IDs
are hard to read, and the real check is whether a hero can reach the
spaces, which the reachability test covers. The pair checks are gone.
Door, secret-door, and open kinds, and the removed diagonal shortcuts,
are now checked only by eye against the reference drawing.

## DUN-13 — Map reachability from the Main Staircase (11 Nov 2026)

Jason wanted a test that walks the whole board from the Main Staircase
and fails if any space is cut off. Open halls, ordinary doors, and
secret doors all count, because a secret door can be found. The walk
reuses the existing neighbor helper and graph search, with no extra
step limit and without stopping in rooms.

Some spaces are still unreachable (no links at all, or sitting in a
component that does not yet join Start). Those identifiers live in an
explicit named list. The test fails if a space is unreachable and not
on the list, or if a listed space becomes reachable. The list can only
shrink as later map-data fixes land. The goal is an empty list.

## DUN-14 — First reachability fix: room-3-11 east door (11 Nov 2026)

room-3-11 already had its west door into `corridor-478-1032`, but that
whole west corridor run was cut off from Start. The 1981 line drawing
shows a second door tab on the east wall, into `corridor-654-1072`,
which is already on the reachable graph. Adding that one ordinary door
lets a hero walk into the room from the east and out through the west
door, so the 14 spaces in that cluster drop off the known-unreachable
list (125 → 111). Other listed gaps stay for later passes.

## DUN-15 — Version badge keeps its dots (11 Nov 2026)

The corner badge is `v` plus the `package.json` version, the same
string Afterlight uses. The live page already had `v0.1.0` in the DOM,
but the parchment color was only 55% opaque, so the periods vanished
and the badge read as `010`. The label is now a stronger tan, a little
larger, and tabular numerals. A page test checks the full `v0.2.0`
string, including the dots.

## DUN-15 — Tag the version on main (11 Nov 2026)

Afterlight tags each version bump on the merge commit after it lands
on main. That tag was created by hand. Dungeon! already created a
GitHub Release when a `v*` tag was pushed, but nothing made the tag.

A workflow on push to main reads `package.json` and, if `v<version>`
does not exist yet, runs the same `gh release create --generate-notes`
command as the tag workflow. That creates the tag and the release
together. GitHub will not start another workflow from a tag written
with `GITHUB_TOKEN`, so this job does not rely on the tag-push
workflow to fire. Tags pushed from outside Actions still use that
existing workflow.

No tag is created on this branch. The first tag, `v0.2.0`, is made
when this change merges to main.

## DUN-16 — Four sure Level 5–6 links (11 Nov 2026)

The line drawing shows door tabs on room-5-01 south into
`corridor-1458-213`, room-5-04 east into `corridor-1991-179`, and
room-6-08 east into `corridor-1817-781`. Wizard's Treasure Room also
opens east into the unlinked square `corridor-1880-295` (no door tab;
the chamber wall is open there). Those four links were on the
reachability shortlist and look unambiguous.

Adding them lets a hero reach 11 more spaces, so the known-unreachable
list goes from 111 to 100. Other listed gaps stay for later passes.

## DUN-18 — First monster card and clip (11 Nov 2026)

This slice adds the Level 1 Goblins card picture and a short mute clip.
The game still cannot draw a monster during a real turn. A local-only
**G** key (Shift+G for the card with no clip) shows the overlay so we
can check the art. Production play does not bind that key.

The lookup builds file names as `L<level>-<monster>` in lowercase
(`L1-goblins.jpg` / `.mp4`). If the monster is unknown, or we have no
clip, the clip is left off and the card can show on its own. The clip
plays first with Skip, then the card sits on a dimmed board with Close.
The blank box on the art gets the name Goblins and the 1981 numbers:
Lightning 6, Fireball 2, Wizard 5, Superhero 2, Hero 4, Elf 3. Monster
cards use a red border. The overlay publishes `CardRevealed` and
`OverlayClosed` so later encounter rules can listen without living
inside the picture code.

## DUN-22 — Drop open-hall skip links near Start (12 Nov 2026)

From Start the five-step glow reached squares that look more than five
printed spaces away. The search itself was fine (cap 5, one step per
space). Open corridor links jumped over a square in between. The
first cut dropped seven tuples near Start. That was not enough: the
glow still used twelve more skip links in the five-step graph,
including `main-staircase`/`1057-974` (via `1098-942`) and
`stairs-west`/`942-774` (via `909-774`). Those twelve are gone too.
The honest neighbor links on each side were already in the data, so
nothing was stranded. Door links stay. Known-unreachable count stays
100.

The first seven: 909-774/986-786, stairs-west/926-664,
1201-1052/1202-1112, 1202-1112/1176-1177, 1202-1112/1204-1177,
1196-1020/1221-1092, and 966-968/887-972.

The twelve that still inflated the Start glow: main-staircase/1057-974,
stairs-west/942-774, 1367-754/1438-716, 1367-754/1433-780,
1408-754/1429-681, 1408-754/1482-762, 1408-754/1433-817,
1429-681/1482-762, 1482-762/1499-850, 1491-803/1512-872,
839-887/916-921, and 1221-1092/1190-1139.

The next cut treated `corridor-1018-1011` as magenta and dropped its
gold neighbors. That was wrong: on the printed board it is the third
gold flagstone on the southwest spoke, mis-tagged as level 4. It is
level 1 again, and the two gold-to-gold opens are back. Honest steps
from Start: 1098-942 (1), 1057-974 (2), 1018-1011 (3), 966-968 (4),
916-921 (5). `room-4-06` is the door off that fourth square.

East of Start the gold hall is honest through 1438-716 and 1433-817.
The three level-6 squares that showed as 5 sat across a wall
(1482-762, 1491-803, 1499-850). Those six gold-to-blue `open` links
are gone. That L6 run has no other path back to Start yet, so it
joins known-unreachable (117). From Start, 37 spaces remain in range.

Local **D** draws the BFS step count on each highlighted space. It is
dev-only, next to **B**.

Two more Start skip links. Start was open to `corridor-1319-730`, the
second northeast square, so that square showed 1 beside `1252-704`.
The west stub `1045-800` was open to `1011-741`, the north bump that
sits on `986-786`, so those two showed 2 beside 2. Those tuples are
gone. `1011-741` is three.

An open hall is only a real step if the two printed squares share an
edge on the B overlay (ink outlines touching, or a few pixels of ink).
Gray floor between them is a skip. 34 `open` tuples had a gray gap of
3px or more; those are gone. Door links were not touched. No new
links were added. A checked-in list of those 34 pairs keeps them from
coming back.

The biggest cut was Start to `corridor-1252-704` (25.6px of gray).
That square still joins `1319-730` and the gold rooms on the northeast
spoke, but that spoke no longer has an open-hall path back to Start.
`room-east` still has its secret door onto `1417-934`. From Start, 28
spaces remain in range. Known-unreachable went from 117 to 252.

Two linked corridor neighbors in the five-step glow must never share a
step number. A same-step allowance (equal counts when two paths are
the same length) was tried and reverted: it was an unrequested change
and it broke that rule. The test is strict again. Jason approved
cutting the corner-only open `1358-918` / `1385-982`; `1385-982` is
now 4 via the real edge through `1417-934`.

Local **L** draws every stored board link once, center to center: open
halls bright green, ordinary doors yellow, secret doors purple dashed.
It is dev-only, next to **B** and **D**. The group uses a data
attribute on the board and a separate display rule, same pattern as
**D**. Plain **L** used to preview Giant Lizard; that card is Shift+L
so the overlay can have **L**.

## DUN-25 — Wrong door partners retargeted to the print (12 Nov 2026)

The twenty-three L-overlay door/secret marks that still skipped gray
were wrong stored partners, not overlay geometry. Each tuple was
checked on the 1981 line drawing. Seventeen were retargeted or
dropped; six looked like remaining gray because the overlay aimed at
the box edge instead of the printed ink gap.

Retargets: room-west onto `1057-974`, room-east-southeast onto
`1385-982`, room-east's secret onto `1417-864` (the east wall; the
west wall already has the ordinary door onto `1319-730`), room-2-03
onto `320-231`, the laboratory onto `1551-356`, the annex onto
`1820-1432`, room-5-10 onto `1924-504`, Queen's Treasure onto
`1802-1189`, room-2-01 onto `395-230`, the Armory onto `401-453`,
room-northeast onto `1319-730`, room-northwest onto `1011-741`,
room-5-09 onto `1354-409`. Dropped extras whose real door was
already stored: room-2-02/`638-260`, room-4-09/`895-1283`,
room-4-04/`874-243`, room-3-11/`478-1032`. Kind never changed.

**Ink-gap overlay.** The L door/secret test no longer uses box math
or a 28px wall band. It rasterizes each mark at the real 5px
round-cap stroke (secrets dashed 14/10) and samples the local
reference PNG; any abyss-gray pixel (luminance 90–205) fails. The
allowlist stays empty. Marks aim at hall-white facing the printed
door gap, not the AABB edge. CI skips that pixel test when the
gitignored PNG is missing.

**Unclear second S.** room-2-02's northeast secret onto `639-160` is
on the print. A second secret onto `669-214` is not clearly printed;
it was dropped rather than guessed or allowlisted.

**Armory path.** The Armory door onto vestibule `401-453` is real.
The print also shows an **S** on room-2-05's east wall into
room-2-08, which already doors north into that vestibule. That
secret is stored, so Armory, `401-453`, and room-2-08 are reachable
again. No link was added through a wall.

**room-3-11 west hall.** The print shows no door on room-3-11's west
wall; gray abyss sits between that room and the north–south hall
(`478-1032` and its neighbors). The dropped west door was the only
stored path into those 13 squares, and it was a through-wall guess.
An **S** on room-3-13's east wall faces that hall, but room-3-13 is
itself off the Start graph. Those 13 corridors stay named
unreachable. No door was invented.

**Printed-neighbor steps.** On top of the strict same-step corridor
test (unchanged): printed neighbors in Start's five-step glow, with
no third space between them, fail when the gap is open floor and the
steps are equal or differ by 2 or more, or when a stored link has a
step difference other than 1. Ink-wall pairs do not fail; they are
listed in the printed-neighbor test. No wall was opened to make numbers match.

From Start the five-step glow is 29 spaces. Known-unreachable is
263 (was 266 after the partner retargets, 252 on main): Armory,
`401-453`, and room-2-08 came back; the 13-square west hall of
room-3-11 did not.

## DUN-26 — Map debug tools live in one folder (12 Nov 2026)

B, L, and D are local map-inspection tools, not the game. They had
been mixed into `src/rendering/` next to the code that draws the
board. They now live in `src/debug-tools/`: the reference overlay
(B), the stored-link overlay (L), the step-number overlay (D), the
dev-only key bindings, the helpers that draw those marks, and the
PNG luminance reader the pixel tests use.

Monster-card preview keys (G, H, R, and Shift) stay in `src/cards/`.
Those preview a card, not the map. Overlay CSS stays in `style.css`.
The Vite plugin that serves the local PNG stays in `vite.config.ts`.
`main.ts` is unchanged. Production still binds none of these keys.
Nothing about how the overlays look or how the game plays changed;
only import paths moved.

## DUN-27 — Debug mode from the web address (12 Nov 2026)

Jason wants the L and D map tools on the live GitHub Pages site, not
only in `npm run dev`. `?debug` in the address turns debug mode on.
`debugOptions` names which overlays start visible: `links` is L,
`steps` is D, comma-separated. Example:
`?debug&debugOptions=links,steps`.

Without `?debug`, production is unchanged: no B/L/D keys, and those
overlays are not in the board. With `?debug`, the keys work on the
live site too. `npm run dev` still turns the tools on with no query.

The address is parsed in one small class, `DebugMode`, in
`src/debug-tools/`. `main.ts` stays thin. Monster-card preview keys
stay local-only.

**B stays local.** The reference drawing is a fan copy we do not
publish. The B key can bind when debug is on, but the overlay still
no-ops if the gitignored PNG is missing. A later PR will add a button
to load a file from the user's own computer.

## DUN-28 — OverlayDrawn, not debug code in DungeonSession (12 Nov 2026)

Jason: DungeonSession should not set debug attributes itself. When it
finishes drawing the play overlay it publishes one event,
`EVENT_OVERLAY_DRAWN` (`OverlayDrawn`). There is no start/end pair.

`DebugOverlayListener` in `src/debug-tools/` hears that event and
adds the L and D overlays from `debugMode` / `debugOptions`, and
binds B/L/D. `DebugMode` takes an `isDev` flag (passed in from
`main.ts`, not read as a global) so `isOn()` is true in `npm run
dev` as well as with `?debug`. `main.ts` then checks only
`debugMode.isOn()` before wiring the map and card-preview
listeners. `main.ts` reads `import.meta.env.DEV` only once, as
the flag passed into `DebugMode`.

`MonsterCardPreviewListener` in `src/cards/` hears the same
OverlayDrawn event and binds G/H/R. Those keys follow debug
mode too, including `?debug` on the live site. With no query on
production, nothing is wired. DungeonSession has no
`import.meta.env` checks and no debug or card-preview code.
`debugOptions` starting visibility is applied on the first
OverlayDrawn only; later redraws re-append L/D marks but leave
the user's toggle state alone.

## DUN-29 — Load the reference drawing from the user's computer (12 Nov 2026)

The printed-board PNG is a fan copy we do not publish, so B is a
no-op on the live site even with `?debug`. A small **Load
reference image** control in `src/debug-tools/` is wired only when
`debugMode.isOn()`. `main.ts` stays thin. There are no new
`import.meta.env` checks.

The picker is `ReferenceImagePicker`. `DebugTools` wires it, and
the L/D and G/H/R listeners, from board lifecycle events. `main.ts`
only checks `debugMode.isOn()` and calls `DebugTools.listen`.

The button opens a file picker. `ReferenceImageFile` reads the
file locally (`URL.createObjectURL`), checks 2200×1702, and
revokes the previous object URL. Nothing is uploaded. Then B
shows that image in the same place as the local
`reference-board-map.png`. Locally, if the PNG is already present,
B still works as today; the picker is another way to supply the
image.

`EVENT_REFERENCE_IMAGE_LOADED` (`ReferenceImageLoaded`) lives in
`reference-image-events.ts`. The picker publishes it on the board
SVG. `bindReferenceOverlay` hears that event and uses the object
URL. If the file is not 2200×1702, a short message says so, and
the image is still used.

No localStorage. That would remember the last file across visits,
but the browser cannot keep the real file, only a copy, and this
PR stays small. A later change can add it if we want.

## DUN-29 — Lifecycle events instead of inline order in main.ts (12 Nov 2026)

Jason asked to combine the two debug blocks in `main.ts`. The
order still matters (OverlayDrawn listeners before the first
draw, picker after the svg is attached), but `main.ts` should
not know that sequence.

Board setup now publishes `EVENT_BOARD_DRAWING` (`BoardDrawing`)
just before the svg is created, and `EVENT_BOARD_DRAWN`
(`BoardDrawn`) once that svg is on the page. Those names follow
the existing `EVENT_` / PascalCase pattern (`EVENT_OVERLAY_DRAWN`
= `"OverlayDrawn"`). The constants live in `board-events.ts`.
`placeBoard` is the one function that fires them, creates the
svg, and appends it.

`DebugTools` subscribes at startup: OverlayDrawn listeners
attach on `BoardDrawing` once (`{ once: true }`, so a second
`BoardDrawing` does not hook them again), and the picker places
itself on `BoardDrawn` once (same `{ once: true }`, because a
new picker instance would not see the first one's `placed`
flag). The picker sits immediately after the svg. Production
still publishes the lifecycle events; it just has no debug
listeners. A class that draws the board says the board was
drawn; it is not also responsible for every debug side effect.
That is the same pattern as OverlayDrawn. No `queueMicrotask`
and no `document.body` fallback.

## DUN-32 — Debug mode treats every secret door as found (13 Nov 2026)

Jason wants to walk the whole map while he checks links. With debug
mode on, `main.ts` asks `everySecretDoor` for every secret-door
connection and passes that list into `DungeonSession` as doors the
party has already found. The session only stores the list and gives
it to movement. It does not know about debug mode, and it does not
read the environment.

With debug mode off, the session still starts from an empty list, so
a secret door stays blocked. Searching for secret doors by the 1981
rules comes later.

## DUN-30 — Tidy src folders (12 Nov 2026)

`place-board.ts`, its test, and `board-events.ts` belong with the
code that puts the board on the page, so they moved into
`src/rendering/`. `main.ts` and `dungeon-session.ts` stay at the
`src/` root. The two version tests in `src/` were renamed to
kebab-case (`app-version.test.ts`, `read-app-version.test.ts`) to
match the files they test. Nothing about how the game plays
changed; only paths and test file names moved.

## DUN-24 — Door overlay lines stop on the wall (12 Nov 2026)

Jason: a door line may not cross gray abyss. For a real shared wall,
**L** now draws the yellow/purple mark from the hall square's center
to the door on that wall, not through the room center. Open halls stay
center to center. The point lives in overlay/display code
(`storedDoorMarkEnds`); movement and stored link data are unchanged.
Twenty-three wrong door/secret partners still skip gray; those stay
for a later data fix and are named in the overlay test so this change
does not paper over them.

## DUN-23 — Giant Rats card and clip (12 Nov 2026)

Same pattern as Hobgoblins and Giant Lizard. Files are
`public/cards/L1-giant-rats.jpg` and `.mp4`. Catalog entry is
`hasClip: true` with art (no `hasArt: false`). Local **R** plays the
clip then the card; **Shift+R** shows the card only. Combat numbers
stay the 1981 Magister Rex list already in `monster-combat-values`
(Lightning 7, Fireball 2, Wizard 6, Superhero 3, Hero 4, Elf 5). The
parchment panel is measured at 74/17 with dark `--ink`, so the
caption stays readable and vertically centered in that box.

## DUN-21 — Level 1 monster draw on entering a gold room (12 Nov 2026)

When a pawn ends its move in an occupied Level 1 room, the session
publishes `RoomEntered` with `{ roomType: "monster" }` on the
CustomEvent detail. `MonsterCardDealer` listens with
`listenForRoomEntered(session, "monster")`, reads
`event.detail.roomType`, and draws only when that matches. It takes
the top card of the Level 1 monster deck and publishes
`MonsterCardDrawn`. `MonsterCardPresenter` listens for that draw and
shows the existing reveal overlay (clip if we have one, then the
card). Overlay close still publishes `OverlayClosed`; the dealer puts
the unfought card on the bottom of the pile, the 1981 rule for that
case. Event-name constants start with `EVENT_` so they autocomplete
together (`EVENT_ROOM_ENTERED`, `EVENT_MONSTER_CARD_DRAWN`,
`EVENT_CARD_REVEALED`, `EVENT_OVERLAY_CLOSED`). The map has no
`"monster"` space kind; `RoomType` is a separate filter (`monster` or
`chamber` so far). Only occupied Level 1 rooms publish
`roomType: "monster"` today.

Possible future refactor: whenever we do that refactoring, if we
do, pull a generic `CardDeck` class out of `MonsterCardDealer` and
`MonsterDeck`, but only once another card type (like Clue's weapons
or rooms) actually needs one.

The deck is the 1981 Magister Rex Level 1 list of 7 cards (Giant
Lizard, Giant Rats x2, Goblins x2, Hobgoblins, Skeleton), shuffled
once per game. Giant Rats and Skeleton have no art yet, so they use
a plain parchment card with the shared caption and a red border.

Start, the Main Gallery, and corridors never draw. Other levels and
chambers do nothing yet. Rooms are not cleared yet, so every entry
into a gold room draws again. Local G / H / L previews still work.

The Goblins art's stats box is dark red, not parchment, so the shared
dark `--ink` caption vanished on it. Lookup now carries caption `ink`
on the same per-card stats-box as the parchment bounds. Goblins uses
`--parchment` ink; Hobgoblins, Giant Lizard, and the no-art cards stay
dark on parchment. The real-turn overlay was already rendering the
caption; it was just unreadable on that art.

Goblins' dark-red panel is taller than the default 74.8/16 bounds
(that box sat at the top of the panel). Its own stats-box is 76/20 so
the name and numbers sit in the middle of that red fill. Hobgoblins
keeps 74.8/16 and Giant Lizard keeps 67/19.

https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/

## DUN-20 — Giant Lizard card and clip (12 Nov 2026)

Same pattern as Hobgoblins, one monster. Files are
`public/cards/L1-giant-lizard.jpg` and `.mp4`. Local **L** plays the
clip then the card; **Shift+L** shows the card only. The hyphenated
slug from DUN-19 already maps `Giant Lizard` to those files. The
shared dark serif caption is unchanged.

Giant Lizard combat numbers are the 1981 TSR card list as posted on
Magister Rex (Lightning 2, Fireball 2, Wizard 5, Superhero 2, Hero
4, Elf 5):
https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/

The Giant Lizard art has a taller parchment box that starts higher
than Goblins and Hobgoblins. A single caption offset sat too low and
overlapped the gem. Lookup now carries each card's stats-box
(`topPercent` / `heightPercent`), defaulting to the Goblins/Hobgoblins
layout. The shared caption still uses the same dark serif; it only
changes where that block sits so the name and numbers stay centered
inside that card's own parchment.

## DUN-19 — Hobgoblins card and clip (11 Nov 2026)

Same pattern as Goblins, one monster. Files are
`public/cards/L1-hobgoblins.jpg` and `.mp4`. Local **H** plays the
clip then the card; **Shift+H** shows the card only. File names
hyphenate spaces (`Giant Lizard` → `L1-giant-lizard`) so later
multi-word monsters drop in the same way.

Hobgoblins combat numbers are the 1981 TSR card list as posted on
Magister Rex (Lightning 3, Fireball 3, Wizard 6, Superhero 3, Hero
5, Elf 4):
https://magisterrex.wordpress.com/2011/04/11/whats-in-that-game-box-dungeon-fantasy-boardgame/

## DUN-19 — Caption ink, centering, and serif (11 Nov 2026)

The caption used cream page text, so it vanished on the parchment, and
it sat too low and too wide for the printed stats box. Shared caption
CSS now uses the same dark `--ink` and Georgia serif as the rest of
the game (name and numbers together), and it centers that block inside
the parchment area. Goblins and Hobgoblins share this one caption
style.

## DUN-17 — No open hall through the gold/magenta wall (11 Nov 2026)

A hero on `corridor-1068-485` (level 1, gold) could highlight
`corridor-1053-429` (level 4, magenta) in one turn. Movement only
walks recorded connections; it does not invent grid neighbors. The
1981 drawing has a wall between those halls. Five `open` links in
`board-open-links-1.ts` crossed that wall: 1053-429 to 1068-485 and
to 1016-486, 999-432 to 1016-486, 1122-456 to 1053-429, and 1122-417
to 1122-456. Those tuples are gone. Same-level joins on each side of
the wall stay. The known-unreachable list is unchanged (100).
Wall-separated pairs for the one-move highlight live in
`src/movement/wall-separated-space-pairs.ts`; the movement test walks
that table so a new pair is data only.
Also listed: 1122-417/1122-456 and 1122-417/1053-429; the leftover
open hall from 1122-417 to 1053-429 is gone. Unreachable count stays 100.

## 2026-11-18 — One kind on a link

Wizard's Treasure Room was stored twice onto the same squares. Jason
added ordinary doors onto `corridor-1828-214` and `corridor-1880-295`
and left the older links in place: a secret door on `1828-214`, and
the open hall on `1880-295` from DUN-16. Movement walks a door whether
or not a secret has been found, so the secret did not block, and the
open hall made the new door do nothing. A pair of spaces keeps one
kind. These two pairs keep the ordinary doors he added. The leftover
secret door and the leftover open hall are gone. `1764-226` is still
a secret door, and that one still blocks until it is found.

## 2026-11-18 — A room may open into a hall

The board check required every numbered room to have a door or a
secret door. Jason joined room-3-16 to `corridor-2044-1485` and
`corridor-1937-1568`, and room-6-06 to `corridor-1680-637`, with open
links and no door. That is the same kind he used where a chamber wall
has no door tab. A numbered room now passes when it has a door, a
secret door, or an open link onto a real space. A room with no link
at all still fails.

## 2026-11-18 — Kitchen and Guard Room corner

Jason checked the printed board around the Kitchen and the Guard Room
(about x 460–540, y 930–1000). The real squares there are
`corridor-522-949` and `corridor-480-996`. `corridor-489-949` was an
extra square with no links, which is why it was the last unreachable
space. `corridor-480-960` sat between the two real squares and was the
only thing joining them. Both extra squares are gone. `522-949` now
opens straight into `480-996`. The Guard Room door on `522-949` stays,
and `480-996` still steps down to `corridor-478-1032`. Nothing on the
board is unreachable from the Main Staircase.

## 2026-11-18 — room-north door mark

room-north's door link was already onto `corridor-1118-486`. The
stored door mark was still named `corridor-1068-485 room-north`, and
its line sat on that old square, from (1068.5, 485) to (1063.5,
502.5). Jason checked the overlay. The printed door is the gap in the
wall between `corridor-1118-486` and room-north just below it. The
mark now uses that pair. It starts at the corridor center (1118,
486.5) and ends at the gap on the corridor's south edge (1119,
504.5).

## DUN-33 — Merge duplicate corridor squares (19 Nov 2026)

Ten pairs of corridor markers were two boxes on one real flagstone.
Each pair is now one square. The box is the union of the two old
boxes, and the id uses the floored center, the same way the other
corridor ids are named (`corridor-<x>-<y>`). Links that named either
old id now name the kept square. The link that joined the two halves
is gone, and a neighbor that was stored twice is stored once. The
room-3-10 door mark follows `corridor-338-1048`. It starts at
that square's center (338.5, 1048) and still ends on the same door
gap (318.5, 1047.5).

Corridor level is not used for monster fights. Jason said to leave
every other level alone, and to keep the surviving square's level for
the two pairs that disagreed. Pair 7 keeps level 5 from
`corridor-1476-598` (the level 1 marker `corridor-1437-598` is the one
that was deleted). Pair 8 keeps level 1 from `corridor-1436-640` (the
level 6 marker `corridor-1475-640` is the one that was deleted). No
board-color check was used for those two. Removing corridor levels
altogether is a later change. The kept square in each pair is the
first id Jason named. A tenth pair, `corridor-1443-554` and
`corridor-1455-562`, is the same kind of double mark. The kept record
is `corridor-1443-554` at level 5, now `corridor-1449-562` with bounds
1403, 530, 93 by 64. Its open halls are `corridor-1391-547` and
`corridor-1457-598`. It does not touch `corridor-1456-640`; the path
goes through `corridor-1457-598`. The gray-floor bans from
`corridor-1454-489` and `corridor-1408-491` follow that square, one
ban each. There are 337 corridor squares, and every space is still
reachable from the Main Staircase.

## DUN-34 — Four spaces split on a printed secret door (19 Nov 2026)

Four stored spaces each covered two printed spaces with a secret door
between them. Each one is now two spaces, joined by a secret door.
A secret door still blocks a hero until the party has found it.
With every secret door found, the whole map is still reachable from
the Main Staircase.

**Torture Chamber.** The named yellow chamber stays `torture-chamber`
(level 4), box 983,1267 153×143. The small flagstone on its southeast
corner is now `corridor-1167-1389` (level 4), box 1143,1370 49×39.
The printed S is about (1136, 1380). The three open halls
(`1078-1246`, `949-1298`, `1155-1317`) stay on the chamber. They
touch the chamber, not the flagstone.

**room-2-05.** The numbered room stays `room-2-05` (level 2), box
316,481 40×79. The flagstone above it is `corridor-351-449` (level 2),
box 322,434 58×31. The printed S between them is about (345, 470).
The open hall into vestibule `401-453` moves onto the flagstone,
because that is the half that touches the vestibule. The south open
hall to `337-584`, the door to room-2-07, and the secret door to
room-2-08 stay on the room. That secret door is on the room's east
wall, about (355, 498), not on the north flagstone.

**room-3-13.** Both halves are orange level-3 rooms. The upper one
keeps `room-3-13`, box 341,1284 94×65. The lower one is `room-3-17`,
box 351,1365 70×86. The printed S is about (375, 1352). The east door
onto `464-1279` stays on the upper room. Level 3 now has 17 numbered
rooms. The old Zenopus count of 16 had stored this pair as one room.
There is a stored door mark named for room-3-13 and room-3-15, but
there was never a door link, and the line drawing shows a solid wall
between the lower room and room-3-15. The mark is renamed onto
room-3-17. No door was added. The lower room also has a printed door
west into a yellow corridor. That door was not stored before, so it
is still not stored.

**stairs-west.** The stair oval keeps `stairs-west` (level 1, down to
level 4), box 811,741 89×48. The flagstone north of the S is
`corridor-897-706` (level 1), box 870,682 54×49. The printed S is
about (885, 735). The open hall to `934-689` moves onto that
flagstone. The door to room-3-04 and the open halls to `792-768` and
`909-774` stay on the stairs. Corridors are 340 (was 337).

## DUN-35 — Room colors follow the printed board (19 Nov 2026)

A room's fill is its level. The 1981 board was checked by laying
Jason's color photo on the line map and sampling each room. Several
numbered rooms were stored in the wrong color zone. Their levels now
match the print. The Armory is level 3, with the orange rooms around
it. The Kitchen is level 2, with the green rooms around it and the
Guard Room. Corridor levels were not touched.

Room ids were left as they are. `room-2-01` is now a level 3 room, and
other ids are in the same boat. Renaming them so the number in the id
matches the level is a later change.

Four spaces are really corridors, not rooms: `room-2-05`, `room-3-16`,
`room-6-01`, and `room-6-02`. They stay numbered rooms for now. A
later change will turn them into corridors.

Numbered rooms per level were 9, 9, 17, 18, 16, and 12. They are now
9, 9, 17, 18, 15, and 13. Levels 1 through 4 stay put, including the
extra level 3 room from the secret-door split (`room-3-17`). Level 5
loses one room and level 6 gains it, because `room-3-08` is printed
light cyan and only one red room (`room-4-18`) comes back the other
way. The old tests expected the earlier census, so they now expect
15 and 13.

Named chambers still total one on level 1, two on levels 2, 3, 4, and
6, and four on level 5. The Armory and the Kitchen traded levels, so
those totals did not move.

Stairs still point where they did. `stairs-west` is still level 1,
down to level 4. Monster cards are still looked up by the monster's
own level. The only room rule that cares about level is "an occupied
level 1 room draws from the level 1 deck." `room-4-06` is that kind of
room now. `room-north` is not, because the print is magenta there.

The level 1 fill moved from `#e3b23c` to `#c8801b` so the tan-orange
rooms are darker than the corridor gold `#d4b44a`. Level 2 moved from
`#3f8f4a` to `#40b84a`. Level 6 moved from `#2f7cc0` to `#0dc4da`.
Levels 3, 4, and 5 stay `#e07020`, `#c4458a`, and `#d23a32`. Chamber
names stay on the cream chamber fill, and the door dots stay dark.

## DUN-36 — Four stored rooms are really corridors (19 Nov 2026)

Jason checked the line map and the color photo. Four stored rooms
were yellow corridor floor, or a room with a corridor stuck on the
end. They are corridors now. Each new corridor keeps the old room's
level for now. Dropping corridor levels is a later change. A secret
door still blocks a hero until the party has found it. With every
secret door found, the whole map is still reachable from the Main
Staircase.

**The hall that was room-2-05.** That green shape is a yellow
corridor. It is now `corridor-336-520` (level 2), on the same box
316,481 40×79. Together with the north flagstone `corridor-351-449`
it is two corridor squares with one secret door between them. The
printed S is in the wall between those squares, and the door mark
sits on that shared edge. The line map and the clear 1981 photo
show a solid wall on the east side, with no S into room-2-08, so
that secret door and its mark are gone. room-2-08 still has its
ordinary door onto `corridor-401-453`. The open hall south to
`corridor-337-584` and the door west to room-2-07 stay on the
south square.

**room-4-16.** The print is a magenta room with a yellow flagstone
on its south side. An S sits in the wall between them, about
(1407, 1489). The room keeps `room-4-16` (level 4), now box
1345,1405 91×76. The flagstone is `corridor-1411-1515` (level 4),
box 1385,1496 53×38. That one secret door joins them. The corridor
floor runs straight through to `corridor-1354-1517` on the west and
`corridor-1452-1517` on the east, so those two joins are open halls.
Their old secret-door marks are gone. The ordinary door north into
`corridor-1384-1372` stays on the room.

**The halls that were room-3-16.** The line map shows two corridor
squares, one above the other, with an open join and no S. The upper
one is `corridor-1986-1495` (level 3), box 1964,1466 45×58. The
lower one is `corridor-1982-1555` (level 3), box 1959,1524 46×63.
They are joined by an open hall. The open link to `corridor-2044-1485`
stays on the upper square. The open link to `corridor-1937-1568`
stays on the lower square.

**North of the King's Treasure Room.** room-6-01 and room-6-02 are
two corridor squares. The printed S between them is about (1892, 633).
They are now `corridor-1858-626` and `corridor-1920-626` (both level
6), on the same boxes 1827,596 62×60 and 1889,596 62×60. The secret
door stays between them. Its mark sits on the shared edge, where the
printed S is, about (1892, 633). The west square keeps the open hall
to `corridor-1799-637`. The east square keeps the open halls to
`corridor-1931-674` and `corridor-1925-566`.

The old room ids and their wall outlines are gone. Numbered rooms
per level were 9, 9, 17, 18, 15, and 13. They are now 9, 8, 16, 18,
15, and 11. Corridors were 340. They are now 346.

## DUN-37 — Missing rooms, a split, and three merged halls (19 Nov 2026)

Jason's color photo is the board where it disagrees with the line
map. Three rooms were missing or stored as one shape. One false
door hid a real gap. Three pairs of corridor markers were one hall
each.

**The red room inside the Queen's Treasure Room.** The photo shows
a red level 5 room in the west lobe of the yellow chamber, about
x1494–1608 and y1097–1192. That is `room-5-17`. The chamber outline
stops at the yellow wall, about x1606. The printed S on the east
wall is a secret door to `queens-treasure-room`. Jason confirmed
that secret door. The other three sides are solid walls. The
chamber's existing door south to
`corridor-1573-1258` stays on the yellow room. It is south of the
red room.

**The green room east of the Kitchen.** The photo shows a green
level 2 room, about x370–447 and y982–1092. The line map is gray
there. The board has nine green rooms and the data had eight, so
this is `room-2-10`. Jason confirmed it has one door, east to
`corridor-478-1032`. The west and south walls are solid.

**room-3-08 is two cyan rooms.** Both pictures show a wall with an
S between them. `room-3-08` stays the lower room because its door
onto `corridor-1662-1078` is on the lower east wall. The upper room
is `room-6-13`. Both stay level 6. The only new link is that secret
door. The upper room is reachable only after the party finds it.

**The yellow square between room-6-07 and room-6-09.** The photo
shows a small yellow space, box 1546,737 42×37. Its center floors
to `corridor-1567-755` (level 6). Two printed S marks sit on its
walls, so both joins are secret doors: north to room-6-07 and
southeast to room-6-09. room-6-07's outline used to cover that
square. The dip is cut off so the yellow floor shows.

**room-4-14 and room-4-15 are not joined.** The stored door and its
mark are gone. No replacement link was added. Removing only that
door made both room-4-13 and room-4-15 unreachable. The missing
link was the ordinary doorway from `corridor-1167-1389` (the
flagstone split off the torture chamber) south into room-4-15.
Both the line map and the photo show a gap there, not an S. The S
on the west side of that square is the secret door that was already
stored to the torture chamber. With that ordinary door in place,
room-4-13 is reachable again once secret doors are found: torture
chamber, secret door into the square, door into room-4-15, then the
open halls west to room-4-13.

The old reachability test already walked every space. It did not
fail because room-4-13 was reachable through the false door. The
known-unreachable list was empty, so it was not hiding this room.
The test now expects that list of gaps to be empty and expects the
reachable set to be the same size as the board. The empty allowlist
file is gone, so a later gap cannot be waved through.

**Three doubled halls on the south row.** Each pair was two markers
on one yellow space. The kept square uses the union box, the first
id's level (4), and a new id from the floored center. Outside links
move once. The join between the pair, and a neighbor stored twice,
drop.

- `corridor-1085-1571` and `corridor-1124-1571` become
  `corridor-1105-1571`, box 1066,1553 78×36.
- `corridor-1161-1569` and `corridor-1195-1569` become
  `corridor-1178-1569`, box 1144,1551 68×37.
- `corridor-1219-1570` and `corridor-1249-1570` become
  `corridor-1234-1570`, box 1204,1553 60×34.

The row is now four open halls: `corridor-1037-1571` to
`corridor-1105-1571` to `corridor-1178-1569` to `corridor-1234-1570`
to `corridor-1285-1569`. None of the old ids had a door mark. The
gray-floor ban between `corridor-1195-1569` and `corridor-1249-1570`
is deleted. Renaming it would forbid the real open hall between the
merged squares. That list is now 29 gray skips and one corner skip.

Numbered rooms per level were 9, 8, 16, 18, 15, and 11. They are
now 9, 9, 16, 18, 16, and 12. Corridors were 346. They are now 344
(three merges, plus the yellow square).

## DUN-38 — Only colored rooms carry a level (19 Nov 2026)

A level sets monster difficulty, and monsters are fought only in the
colored rooms. `level` exists only on a room. A corridor, a chamber,
the Main Gallery, and the Main Staircase do not have one. The type is
a room member plus one member for each other kind, so the compiler
rejects a level anywhere else. `createRoom` builds a room.
`createSpace` builds everything else. There is no `destinationLevel`.

The 1981 rulebook calls stairs rounded corridor spaces. They change
how the board looks and nothing about play. The old `stairs-west`
oval is now `corridor-855-765`, the floored center of its box
(811, 741, 89 by 48). Its door, secret door, and open halls moved
with it. The `stairs` kind is gone. The renderer still paints that
one corridor as a tan rounded rectangle with three stripes, because
that is how the oval was drawn. The only list of those painted
squares is `src/rendering/board-decorations.ts`. Gameplay and the
board types do not read it. Another stair oval is another line in
that list. The Main Staircase is still the start,
with no level. Monster cards still have their own levels.

A tooltip says "level N" only for a numbered room. `data-space-level`
and the room-color fill are used only for rooms. Corridors stay gold,
except the painted stair oval. Chambers and the Main Gallery stay
cream. The rest of the board paint did not change. See
`docs/screenshots/dun-38-after-full.png`.

Numbered rooms per level stay 9, 9, 16, 18, 16, and 12. Corridors
were 344. They are 345, because the stair oval is a corridor now.

## DUN-39 — Room ids name their level, color, and reading-order number (19 Nov 2026)

Every colored room now has an id of the form `room-level-<LL>-<color>-<NN>`,
for example `room-level-01-caramel-03`. The color words are caramel,
green, orange, purple, red, and blue for levels 1 through 6. `LL` and
`NN` are two digits. On each level the rooms are numbered `01` through
`N` in reading order: the top of the room's box, then its left edge.
There are no gaps. Old numbers were not kept, because every id changed
format anyway. Compass names such as `room-north` are gone.

Nothing else about a room moved. Levels, boxes, wall outlines, and
links are the same rooms as before. The counts stay 9, 9, 16, 18, 16,
and 12. The board paint is unchanged. See
`docs/screenshots/dun-39-after-full.png`.

Earlier entries in this log still use the ids those changes were made
under. The live names are:

| Old id | New id | Level |
| --- | --- | --- |
| `room-northeast` | `room-level-01-caramel-01` | 1 caramel |
| `room-east-northeast` | `room-level-01-caramel-02` | 1 caramel |
| `room-northwest` | `room-level-01-caramel-03` | 1 caramel |
| `room-east` | `room-level-01-caramel-04` | 1 caramel |
| `room-west` | `room-level-01-caramel-05` | 1 caramel |
| `room-southeast` | `room-level-01-caramel-06` | 1 caramel |
| `room-east-southeast` | `room-level-01-caramel-07` | 1 caramel |
| `room-4-06` | `room-level-01-caramel-08` | 1 caramel |
| `room-south` | `room-level-01-caramel-09` | 1 caramel |
| `room-2-09` | `room-level-02-green-01` | 2 green |
| `room-3-04` | `room-level-02-green-02` | 2 green |
| `room-3-05` | `room-level-02-green-03` | 2 green |
| `room-3-06` | `room-level-02-green-04` | 2 green |
| `room-3-07` | `room-level-02-green-05` | 2 green |
| `room-2-10` | `room-level-02-green-06` | 2 green |
| `room-3-09` | `room-level-02-green-07` | 2 green |
| `room-3-10` | `room-level-02-green-08` | 2 green |
| `room-3-11` | `room-level-02-green-09` | 2 green |
| `room-2-01` | `room-level-03-orange-01` | 3 orange |
| `room-2-02` | `room-level-03-orange-02` | 3 orange |
| `room-3-01` | `room-level-03-orange-03` | 3 orange |
| `room-2-03` | `room-level-03-orange-04` | 3 orange |
| `room-3-02` | `room-level-03-orange-05` | 3 orange |
| `room-2-04` | `room-level-03-orange-06` | 3 orange |
| `room-2-06` | `room-level-03-orange-07` | 3 orange |
| `room-2-07` | `room-level-03-orange-08` | 3 orange |
| `room-2-08` | `room-level-03-orange-09` | 3 orange |
| `room-3-12` | `room-level-03-orange-10` | 3 orange |
| `room-3-13` | `room-level-03-orange-11` | 3 orange |
| `room-4-12` | `room-level-03-orange-12` | 3 orange |
| `room-3-17` | `room-level-03-orange-13` | 3 orange |
| `room-3-14` | `room-level-03-orange-14` | 3 orange |
| `room-4-17` | `room-level-03-orange-15` | 3 orange |
| `room-3-15` | `room-level-03-orange-16` | 3 orange |
| `room-5-01` | `room-level-04-purple-01` | 4 purple |
| `room-4-01` | `room-level-04-purple-02` | 4 purple |
| `room-4-02` | `room-level-04-purple-03` | 4 purple |
| `room-4-03` | `room-level-04-purple-04` | 4 purple |
| `room-4-04` | `room-level-04-purple-05` | 4 purple |
| `room-5-09` | `room-level-04-purple-06` | 4 purple |
| `room-4-05` | `room-level-04-purple-07` | 4 purple |
| `room-3-03` | `room-level-04-purple-08` | 4 purple |
| `room-north` | `room-level-04-purple-09` | 4 purple |
| `room-4-08` | `room-level-04-purple-10` | 4 purple |
| `room-4-07` | `room-level-04-purple-11` | 4 purple |
| `room-4-09` | `room-level-04-purple-12` | 4 purple |
| `room-4-10` | `room-level-04-purple-13` | 4 purple |
| `room-4-11` | `room-level-04-purple-14` | 4 purple |
| `room-4-13` | `room-level-04-purple-15` | 4 purple |
| `room-4-16` | `room-level-04-purple-16` | 4 purple |
| `room-4-14` | `room-level-04-purple-17` | 4 purple |
| `room-4-15` | `room-level-04-purple-18` | 4 purple |
| `room-5-02` | `room-level-05-red-01` | 5 red |
| `room-5-04` | `room-level-05-red-02` | 5 red |
| `room-5-03` | `room-level-05-red-03` | 5 red |
| `room-5-05` | `room-level-05-red-04` | 5 red |
| `room-5-06` | `room-level-05-red-05` | 5 red |
| `room-5-07` | `room-level-05-red-06` | 5 red |
| `room-5-08` | `room-level-05-red-07` | 5 red |
| `room-5-10` | `room-level-05-red-08` | 5 red |
| `room-5-11` | `room-level-05-red-09` | 5 red |
| `room-5-17` | `room-level-05-red-10` | 5 red |
| `room-5-12` | `room-level-05-red-11` | 5 red |
| `room-5-13` | `room-level-05-red-12` | 5 red |
| `room-5-14` | `room-level-05-red-13` | 5 red |
| `room-5-15` | `room-level-05-red-14` | 5 red |
| `room-5-16` | `room-level-05-red-15` | 5 red |
| `room-4-18` | `room-level-05-red-16` | 5 red |
| `room-6-03` | `room-level-06-blue-01` | 6 blue |
| `room-6-04` | `room-level-06-blue-02` | 6 blue |
| `room-6-05` | `room-level-06-blue-03` | 6 blue |
| `room-6-07` | `room-level-06-blue-04` | 6 blue |
| `room-6-06` | `room-level-06-blue-05` | 6 blue |
| `room-6-08` | `room-level-06-blue-06` | 6 blue |
| `room-6-09` | `room-level-06-blue-07` | 6 blue |
| `room-6-10` | `room-level-06-blue-08` | 6 blue |
| `room-6-13` | `room-level-06-blue-09` | 6 blue |
| `room-6-11` | `room-level-06-blue-10` | 6 blue |
| `room-6-12` | `room-level-06-blue-11` | 6 blue |
| `room-3-08` | `room-level-06-blue-12` | 6 blue |

## DUN-40 — Seven board corrections (19 Nov 2026)

Jason checked the aligned color photo against the stored map. Where the
photo and the line map disagree, the photo wins. Each fix below is one
he found on the board. Numbered rooms stay 9, 9, 16, 18, 16, and 12.
Corridors stay 345: one doubled square is gone, and one yellow square
that had been swallowed by a room is added. The Main Gallery is no
longer its own space, so the board has one fewer space. With every
secret door found, the whole map is still reachable from the Main
Staircase. See `docs/screenshots/dun-40-after-full.png`.

**The door west of room-level-03-orange-13.** The photo shows a door
on the room's west wall, facing `corridor-313-1411`. That door is
stored now. The mark runs from the corridor center (313, 1411.5) to
the hall side of the gap (340, 1411).

**One south-row square.** `corridor-989-1495` and `corridor-1019-1495`
were two boxes on one yellow flagstone. They are now
`corridor-1004-1495`, box 974, 1479, 60 by 32. The open halls to
`corridor-949-1495` and `corridor-1047-1494` stay, once each. The link
between the two halves is gone.

**The two blue rooms by the King's Treasure Room.**
`room-level-06-blue-01` and `room-level-06-blue-02` do not share a
door. The stored door and its mark are gone. Each room keeps the door
it already had on another wall.

**The yellow square under room-level-06-blue-04.** The box
1546, 737, 42 by 37 sat about 10 pixels too far north. It is now
1546, 747, 42 by 37, id `corridor-1567-765`. The two secret doors, to
`room-level-06-blue-04` and `room-level-06-blue-07`, moved with it.
Their marks sit on the shifted walls.

**Wizard's Laboratory and Wizard's Treasure Room.** The direct door
between those two chambers, and its mark, are gone. The corridor
between them is `corridor-1671-350`. The treasure room already doors
onto it. The laboratory meets that square at its northeast tip. The
photo does not show a door tab there, so the new link is an open hall
and has no mark. The laboratory's door onto `corridor-1551-356` stays.

**One circle at Start.** The Main Staircase and the Main Gallery were
two spaces on the same circle, joined by an open hall. They are one
space now: `main-staircase`. It is still the start, and it is safe.
The gallery's open halls (to `corridor-1045-800`, `corridor-1304-898`,
`corridor-1098-942`, and `corridor-1197-970`) are on the staircase.
The `mainGallery` kind is gone, including the branches that described
it and the branch that let a pawn stand on it. Standing on Start was
already allowed. A hero can still walk through the circle. The five-step
glow from Start is one step shorter on every path that used to pass
through the gallery, so it now reaches 27 spaces.

**The yellow square west of room-level-01-caramel-07.** The room
outline had swallowed the flagstone at about x 1342–1387, y 1009–1047.
That square is `corridor-1365-1028`, box 1342, 1009, 46 by 39. The
room outline stops at the caramel wall. The photo shows a door on that
west wall, so the square doors into the room, and the mark runs from
the square's center (1365, 1028.5) to the gap (1382, 1030). The square
opens north into `corridor-1385-982` and south into `corridor-1363-1074`.
Those two corridors had been stored as doors of the room, because the
room outline covered the square. Those room doors, and the north door
mark, are gone.

## DUN-41 — Card art is keyed by card name (2026-11-20)

In the 1981 game the same card is printed for more than one level.
Troll is on levels 4 and 5, Giant Spider is on levels 2 and 3, and
Jade Idol is on levels 4, 5, and 6. A picture filed as `L4-troll`
would be the wrong file when that same Troll is drawn on level 5.
The picture is the card, so the file name is the card's name
(`troll.jpg`, `giant-spider.jpg`, `jade-idol.jpg`). The catalog finds
art by that name. It does not store a level, and lookup does not take
one. The four clips follow the same names (`goblins.mp4` and the
other three). Skeleton now has a picture, so the plain parchment
stand-in is gone.

The six numbers on a card used to stack the four classes in one tall
column, and the last line was cut off. Every monster caption now
reads in three columns of two: Lightning and Fireball, Wizard and
Superhero, Hero and Elf.

The web images are 768 by 1152 (2:3). That size keeps the Pages site
light. Treasure and trap pictures are in `public/cards/` for a later
change. This one does not deal them.

## 2026-11-21 — Where agent rules, history, and feature notes live

`AGENTS.md` holds standing rules for agents. `docs/decisions.md` holds the history. `docs/features` holds per-feature notes.
Review fixes: generic JIRA branch names, "user" instead of "player", and no visual-check rule. The `!x` bullet and the Reviews "Never push to main" line stay as first written.

## 2026-11-21 — Gitflow reference in the branch rules

The Branches section of `AGENTS.md` now links to Atlassian's Gitflow workflow and states the short version of it. Agents need that so they follow Jason's release process: features merge back into `develop`, a release takes only fixes and then merges into both `main` and `develop` with a version tag, hotfixes are the only branches cut from `main`, and `main` only holds stable tagged releases. This repo has no `develop` yet, so branches still come off `main` until one exists.

## 2026-12-04 — One feature note per feature

`docs/features/` is an index plus one short note per feature. A single long page would mix the board, movement, cards, and debug tools, and it would be hard to update one of them without touching the others. Each note says what the player can do, the main files, and how the pieces connect (the board events, `OverlayDrawn`, `RoomEntered`, and the card events). The first notes are the board map, hero movement, monster cards, and debug tools. Edit a note by hand in the same change that changes that feature. This log stays the history of why. The notes stay a map of the code.

## 2026-12-04 — Tests check behavior, not source text

A test that reads `dungeon-session.ts` or `main.ts` as a string, or
that checks a list of file names under `src/debug-tools/`, fails when
the wording moves even if the board still behaves. The rules those
tests were guarding already show up on the board. With debug off, the
session draws no link marks, step numbers, or reference overlay, and
it does not place the reference-image button. B, L, D, and G do
nothing until the debug listeners are wired, and the same keys show
the overlay or the Goblins card when they are. Those behavior tests
stay. The source-text tests are gone.

## 2026-12-04 — Outline tests check closeness to the traced box, not frozen snapshots

Chamber and room wall outlines are still hand-traced polygons. A snapshot
of every point fails when a coordinate moves, even when the outline still
sits on the board and still matches its traced box. Those 92 snapshots
are gone. Each outline still has to have at least three points, stay
inside the 2200×1702 reference image, and stay within 40 pixels of that
space's traced box. An intentional retrace no longer needs a snapshot
update.

## 2026-12-04 — One test per rule

A second test that checks the same rule fails twice when that rule
breaks and makes it unclear which check matters. Each rule keeps one
behavior test, so the copies are gone.

## 2026-12-04 — Tests check rules, not copies of stored data

A test that locks a stored count, a pixel box, or a copied list fails when that number moves, even when the board still follows the rule. The checks that stay ask what a player would notice: a corridor still links to a space, a stats caption still sits on the card, and a hero still stops after five spaces. Exact copies of stored data are gone.

## 2026-12-04 — Preview keys share one table test

G, H, R, and Shift+L each open a monster card while debug is on, so one table presses those keys and checks the card a player sees. Plain L stays its own case because that key does not open a card, and another case checks that nothing opens when debug is off.

## 2026-12-04 — Level 2 rooms still draw no monster

The old no-draw check clicked a Level 3 room the hero could not enter, so it passed without playing the rule. The hero now walks from corridor-336-520 into room-level-02-green-01, and that room still draws nothing because only the Level 1 deck exists.

## 2026-12-04 — Door marks name a real link

Every stored door mark must sit on a real link, and a secret door counts. Leftover marks were never drawn, and they hid stale data after a rename or a removed link. Thirty-four of them are gone.

## 2026-12-04 — Room tooltips name the printed color

A numbered room's hover text is now the room number, the color word stored in its id, and the level, as in "Room 14, orange, level 3", so the picture can be checked against the 1981 board. Corridors, chambers, and the Main Staircase still show no color and no level. Long chamber names wrap and shrink to the wall outline, so Torture Chamber, Queen's Treasure Room, King's Library, and Wizard's Laboratory stay inside their rooms.

## 2026-12-04 — Version and tag every merge by PR number

Every merge to main is tagged `v<major>.<pull request>.0`. The major is the major already in `package.json`. The minor is that pull request's number. The patch is 0. With major 0, pull request 63 is `v0.63.0`.

The tag holds the version. The workflow does not commit a version bump back to main. That commit would be a second change on main that never went through a pull request, and the next merge would have to fight it. `package.json` stays the place to change the major. The release tag is the record of what shipped for that merge.

The job reads the pull request number from the merge commit subject (`(#63)` or `Merge pull request #63`). It uses the built-in `GITHUB_TOKEN` with `contents: write` to create the tag and a GitHub Release with auto-generated notes. A tag created with that token does not start the separate "release on tag" workflow, so this job creates the release itself. `contents: write` is enough to push the tag and open the release. No repository or Pages setting has to change.

The Pages build on that same push runs the same script. When it prints a version, that string is passed into the Vite build in `readAppVersion`, and the corner badge shows it. Local dev, and a commit with no pull request number, keep the `package.json` version.

## 2026-12-04 — Every 1981 monster card has an encounter clip

The first four clips were opted in with a `hasClip` flag on the card catalog. Skeleton was in that catalog with the flag off, and the other monster pictures in `public/cards/` had no clip at all. The new clips use the same names as those pictures (`skeleton.mp4`, `troll.mp4`, and the rest), with no level in the file name.

Lookup no longer stores which cards have a clip. The 1981 monster names live in one list. For each name, the picture is `cards/<slug>.jpg` and the clip is `cards/<slug>.mp4`, where the slug is the card name in lowercase with spaces turned into hyphens. A name that is not in the list still has no picture and no clip. Level 2 and above still do not draw a card. Only the files and the lookup are in place for those monsters.

## 2026-12-05 — Secret doors are found per player, on the next turn

The 1981 rules say a secret door is found by the player who ended a turn beside it and rolled, and it then works as a normal door for that player only. The old movement list already took a list of found secret doors and refused the step until one was in the list. That list is now one player's memory, not the whole party's. A successful roll is stored as found this turn, and it is added to the usable list only when the next turn begins, so the same turn cannot walk through it.

Elves succeed on 1–4 and the other three classes on 1–2, from one injected die. The live piece is a Hero. The Search button is how a player stays put and rolls. Failing leaves the door shut so the next turn can try again.

Found doors are written to `localStorage` so a reload keeps them. Debug mode still starts with every secret door already found, so map work is unchanged.

A killed player would forget every secret door, and the Secret Door treasure card would skip the roll. Neither death nor treasure cards with powers exist yet, so those rules are not wired. Chamber monsters are not fought yet either, so staying to search again does not draw a second monster because no chamber fight is started.

## 2026-12-05 — A turn is not a secret door

The first search slice stacked a play object, a turn object, a search object, and a memory object, and most of them only forwarded the call. The player's secret doors are now one record: doors they can use, doors found this turn, and the save. The die rule is a function. Searching is a function that uses that rule and writes the record.

Ending a turn and starting the next one are not secret-door ideas. `src/turns/turn.ts` owns that and publishes `TurnBegan`. The secret-door record listens and only then promotes doors found this turn, so the same turn still cannot walk through a door it just found. The Next turn button lives with the turn, not with the search panel. There is still one pawn, so this is not hot-seat play.

## 2026-12-05 — A missed search is saved with the doors

A failed search used to leave the save unchanged, because only found doors were stored. Reloading then offered another roll on the same turn. The save now stores that this player already searched. Loading that flag ends the turn, and the next turn clears it. The player's record writes the whole search at once: they have searched, and a door they found waits until the next turn. The session publishes the roll and ends the turn. It does not record the search itself.

## 2026-12-05 — A Level 1 fight is 2d6 against the class number

The 1981 card prints a number for each class. The hero rolls 2d6 and kills the monster when the total meets or beats that number. The fight is mandatory: the card overlay has Roll, and it cannot be closed without rolling. The fight ends the turn whether the hero hits or misses, so leftover movement is lost.

A miss does not use the Monster Attack Table yet. The turn ends, and the same card stays in that room. On the hero's next turn they may roll again or walk out. Walking out puts the card on the bottom and leaves the room uncleared, so a later entry draws a new card. A kill puts the card on the bottom and clears the room. There is no treasure draw yet. `MonsterKilled` and `RoomCleared` are published for later treasure and grave markers.

A cleared room is walked through like a corridor. It does not stop movement, and entering it draws no card.

Killing the monster and walking out both return the card that is in that room. One method does both, and it publishes `MonsterCardReturned` either way. The overlay does not close on that event. It closes when the hero leaves the space, and when the next turn starts, so a kill result stays up until one of those.

## 2026-12-05 — DungeonSession keeps the rules, PlayOverlay draws

`DungeonSession` had grown past the rules. The same class placed the piece, ended the turn, and also built the SVG, the glow, the hero token, and the click handler. A change to a move had to be made in the same file as a change to how the glow is painted.

The session now only runs the rules. `moveTo` places the piece, publishes `SpaceLeft`, ends the turn when the landing is beside an unfound secret door, and publishes `RoomEntered` for an uncleared Level 1 room. `searchForSecretDoor` and `beginNextTurn` stay on the session. When that state changes, a private `publishPlay` publishes `PlayChanged` with no detail. `play()` returns the piece, the step counts, the doors to search, the found doors, the player, and whether the turn has ended. The board, the layout, the monster deck, and the fight do not change during a game, so they stay on the session and are passed into the overlay once.

`PlayOverlay` owns the board SVG, the overlay group, the glow, the hero token, and the highlight click, which calls `moveTo`. Its constructor takes the session, the board, the layout, the deck, and the fight. `placeBoard` reads those four from the session and passes them in, because the live game has one of each. Tests pass the board, layout, deck, and fight they already hold. A roll test passes the same fight into the session, since the turn and the cleared room listen to that fight. The first frame is drawn by reading `play()` inside `element()`, and later frames are drawn when `PlayChanged` fires. The overlay then publishes `OverlayDrawn` with the same detail as before, including the SVG. Debug marks, found-door marks, the turn button, and the search panel still hear `OverlayDrawn`, and they still run after the glow is replaced.

`OverlayDrawn` stays the display event. The name means the overlay was drawn. The session publishes `PlayChanged` because that is the rules change, and the view reads `play()` for the snapshot. `main.ts` still only opens the session and places the board.

## 2026-12-05 — A miss rolls the 1981 monster attack

A missed fight rolls 2d6 on the Monster Attack Table. 2 kills the hero: the same pawn goes back to Start and forgets every secret door it found. 3 is a serious wound: back to Start, and found doors stay. 4–6 is a light wound: the hero retreats to the nearest empty corridor, fewest steps and then space id, and loses its next turn. 7–8 stunned and 9–12 missed leave the hero in the room with the same card, so the next turn can fight again or leave. A kill, a serious wound, or a light wound puts the card on the bottom and leaves the room uncleared.

Treasure drops are not applied yet. `MonsterAttacked` carries the roll and the result so treasure can listen later. A killed hero keeps the same pawn for now.

## 2026-12-05 — A cleared room shows a brown grave marker

The 1981 rules put a brown grave marker in a room that has been cleaned out, and never in a chamber. Those rooms are already walked through like empty corridors, and entering one draws no card. This change is only the picture.

`GraveMarkers` listens to `RoomCleared`. When the play overlay is drawn, it paints a small brown stone with a cross in the middle of each cleared room, under the hero. Rooms that were already cleared when the drawing starts listening are included, so the first picture has them. A chamber can be recorded if a kill names one, and the drawing skips it.

`clearedRooms` is readable on the session so the drawing can see that list. Clearing, the fight, and movement are unchanged.

Cleared rooms are still not saved. A reload starts from an empty list, so the marker cannot outlive a reload until the rules remember cleared rooms the way found secret doors are remembered.

## 2026-12-05 — A room kill draws one treasure card

Killing a monster in a room draws the top card of that room's level from the 1981 treasure list and gives it to the hero. The hero's gold is the sum of the cards they carry. A chamber kill draws nothing. Magic Sword, ESP Medallion, Crystal Ball, and the Secret Door Card count as gold only. Dropping treasure when the monster strikes back is not in this change.

Monster cards and treasure cards share one `Deck`. It shuffles and draws. A monster card still goes back on the bottom after a kill or when the hero leaves it behind.

The picture is the card name turned into a file name, with a gold border. The Secret Door Card picture is `secret-door.jpg`. The hero's gold total sits in the corner.

## 2026-12-06 — The play screen lists each player's treasure

There is still one pawn, so the Players section lists that one player. `players()` returns the pawn's identifier, class, and the same `HeroTreasure` the dealer already fills. The panel only reads that list. `TreasureFound` tells it to read the cards again. A later drop can call `listenForTreasureChange` with its own event, and the same picture refreshes. Dropping treasure is not in this change.

The closed bar is a short header and the class button in the title area, so it stays off the board and clear of the corner gold total. Clicking the button opens that player's gold and cards as a dropdown, which may cover the map. Clicking the same button again closes it. The class is the button label, not a second line in the details.

The session accepts treasure decks the same way it already accepts a monster deck, so a test can kill a room monster and check the card the hero received. The live game still shuffles the 1981 lists.

## 2026-12-06 — Monster strike-back leaves the session

`DungeonSession` had grown to hold movement, secret-door search, fight wiring, and the hero's answer to a monster attack. The next rule is treasure dropped when the monster strikes back, and that does not belong in the session file.

`MonsterAttackAftermath` listens for `MonsterAttacked`. It forgets secret doors, skips the next turn, and moves the hero to Start or the nearest empty corridor. The session still rolls the attack and still places the piece. `openFightSupplies` builds the monster deck, the fight, the treasure dealer, and the cleared-room list, and wires those together. Treasure drops are still not applied.

## 2026-12-06 — A monster strike-back drops treasure

The 1981 monster attack table also makes the hero drop treasure. That choice lives on the attack reaction, next to the other results: killed drops every card, a serious wound drops half rounded up, a light wound or a stun drops one, and a miss drops none. The cheapest cards go first. A special card is only as valuable as the gold printed on it.

`TreasureDrop` takes those cards off `HeroTreasure` when `MonsterAttacked` fires. The session's event target is passed in when the aftermath and the drop are created, so neither keeps a listener field that `listen()` fills in later. `DroppedTreasure` keeps the cards by room, in memory only, so a reload forgets them. The same pile is handed to `TreasureCardDealer`. On `MonsterKilled` the dealer gives that room's dropped cards back and publishes `TreasureReclaimed` with each card's name, its gold, and the new total. It then draws the usual card when the space is a room and publishes `TreasureFound` for that new card only. A chamber still draws nothing, so a kill there publishes only `TreasureReclaimed`. A drop publishes `TreasureDropped`. The treasure overlay, the Players list, and the corner gold total listen and read `HeroTreasure` again. None of them stores its own copy of the cards.

## 2026-12-06 — Event files live in src/events

Folders group files by role, the way a Rails app keeps models together and jobs together, not by feature. An event file is the name constant, the detail type, and the function that reads that detail. Those files now live in `src/events/`. A class that also published an event keeps the class where it was, and only the event part moved. The feature map in `docs/features.md` records which feature each of those files belongs to.

## 2026-12-06 — RoomType stays with the board

`RoomType` is the board's monster-or-chamber filter, not part of the `RoomEntered` event. The type lives in `src/board/room-type.ts`. `src/events/room-entered.ts` is the event class, and it imports `RoomType` from the board.

## 2026-12-06 — Events are classes, not detail bags

Each event we publish is now a small class that extends `Event`. The constructor takes the data, and `super` gets the same PascalCase name the listener already uses with `addEventListener`. A listener checks `event instanceof TreasureReclaimed` and then reads `event.cards`. It does not open `event.detail` and guess the shape.

We write every one of these events ourselves, so the old readers were checking data we had just built. Those readers, and the helpers under them, are gone. Every event is a class, even with no data, for consistency. One class lives in one file, directly in `src/events/`. The feature map records which feature each file belongs to. The player still sees the same fights, cards, and gold.

## 2026-12-06 — Listeners take the event class

A listener that registered for one event still checked `instanceof` and still passed the event name as a constant. `listen` does that check once. It reads the name from the class and calls the handler with the typed event. `MonsterCardDealer` is the first caller. The constants stay until the other listeners move over.

## 2026-12-06 — The session field is preparedDungeonSession

The private field was renamed to `preparedDungeonSession`. That is a clearer name for the session's starter-kit object, the bundle built by `prepareDungeonSession`.

## 2026-12-06 — Dropped treasure survives a reload

Dropped cards used to live only in memory, so a reload forgot the pile left in a room. `DroppedTreasure` now reads and writes an injected store, the same way cleared rooms do. The live game passes `localStorage`. A missing or corrupt save starts with no dropped cards. The hero's own cards are still not saved.

## 2026-12-06 — Secret doors are stored by door

A secret door is one door. The players who found it are a list on that door, not a separate door record for each player. The save is `StoredSecretDoorDiscoverers`: the door's identifier maps to the names of the players who discovered it. The identifier is the two spaces in a fixed order, so the door is the same door whichever way it is faced. A missing save, a corrupt save, and a save in the old per-player shape all start with no discoverers.

Whether this player already searched this turn, and which finds have not opened yet, are not properties of the door. They stay in `dungeon.secret-door-turn-records`. A reload must not offer another roll after a miss, and a find must not open until the next turn.

## 2026-12-06 — One event handler per side effect

Each side effect of an event is its own small handler. No catch-all class listens for one event and then does several unrelated jobs.

`MonsterAttackAftermath` listened for one attack event and then dropped treasure, forgot secret doors, skipped the next turn, and moved the hero. Those are four results, so each one now has its own listener in `src/event-handlers/`: `TreasureDropListener`, `SecretDoorLossListener`, `SkippedTurnListener`, and `HeroRelocationListener`. A listener is a few lines and calls a class that already owns the work.

The strike itself is also one event per roll result: `HeroKilled`, `HeroSeriouslyWounded`, `HeroLightlyWounded`, `HeroStunned`, and `HeroUnharmed`. Each event constant starts with `EVENT_`. `MonsterAttack` reads the 2d6 total and publishes that event directly. The old `MONSTER_ATTACK_` result names are gone. There is no result-to-effects table. The drop listener hears the four rolls that drop cards. The door listener hears `HeroKilled`. The turn listener hears `HeroLightlyWounded`. The relocation listener sends a killed or seriously wounded hero to Start, and a lightly wounded hero to the nearest empty corridor. `SafeSpaceFinder` chooses that space. `prepareDungeonSession` builds the `TreasureDrop` and hands it to the drop listener. `MonsterAttack` still rolls when the monster misses. The player still sees the same wounds, drops, doors, and moves. Event handlers live in `src/event-handlers/`, events in `src/events/`. Tests live in `test/` mirroring `src/`; existing colocated tests move over in later small PRs. `src/events`, `src/combat`, `src/pieces`, `src/secret-doors`, `src/movement`, `src/repositories`, `src/board/map-data`, the tests directly under `src`, and five `src/debug-tools` tests moved.

## 2026-12-06 — Character class lives in models

`CharacterClass` is elf, hero, superhero, or wizard. It first lived in `src/secret-doors/` because the secret-door search was the first code that needed a class. Combat, the session, the seated player, and the Players bar use it too. It is a domain model type, and folders are named for roles, so it lives in `src/models/character-class.ts`. The search still reads that same type. The player still sees the same classes.

## 2026-12-06 — Commands are verb-named classes

Action classes are commands. A command is a verb-named class with one `call` method. That method takes one keyword-style object argument. `HeroAttackMonster` is the first. It replaces `MonsterFight.roll(monsterName, spaceIdentifier)` with `call({ monsterName, spaceIdentifier })`. The roll still publishes `MonsterKilled` or `MonsterMissed`. The class still lives in `src/combat/hero-attack-monster.ts`. A flat `src/commands/` folder is coming.

## 2026-12-06 — Card files leave the cards folder

`src/cards` groups files by feature, and feature folders are going away. Files move into role folders. `MonsterCardPreviewListener` hears `OverlayDrawn` and binds the debug preview keys, so it is an event handler. It now lives in `src/event-handlers/monster-card-preview-listener.ts`, and its test lives in `test/event-handlers/`. The feature maps in `docs/features.md` and `docs/features/` record which files still belong to the card features.

## 2026-12-06 — Package version matches the pull request

Every pull request sets `package.json` to `0.<pull request number>.0` before it is pushed. That is the same version `tag-version.yml` writes as `v0.<number>.0` when the pull request merges. CI reads the pull request number from the pull request event and fails when the package version is different.

## 2026-12-06 — Release notes come from the pull request

Each release's notes are the merged pull request's "What this does and why" section, plus a link to that pull request. The pull request number comes from the `v0.<number>.0` tag, or from the merge commit when the tag is not in that shape. If the section is missing, the release keeps GitHub's generated notes.

## 2026-12-06 — Deck lives in models

`Deck` is a domain model, so it moves from `src/cards/deck.ts` to `src/models/deck.ts`. Its test moves to `test/models/deck.test.ts`. `src/cards` and `src/combat` are feature folders being emptied into role folders.

## 2026-12-06 — Treasure models leave the cards folder

`TreasureCard`, `HeroTreasure`, and `DroppedTreasure` are domain models, so they move from `src/cards/` to `src/models/`. `src/cards` and `src/combat` are feature folders being emptied into role folders.

## 2026-12-06 — Cleared rooms live in models

`ClearedRooms` is a domain model, so it moves from `src/combat/cleared-rooms.ts` to `src/models/cleared-rooms.ts`. `src/cards` and `src/combat` are feature folders being emptied into role folders.

## 2026-12-08 — Card lists live in catalogs

`src/cards` is a feature folder being emptied into role folders. The 1981 monster names, the level 1 monster deck, the treasure lists, the treasure decks, the combat numbers, and the helpers that build those piles are fixed game data. They live in `src/catalogs/`. `treasure-card-pile.ts` builds those lists. It does not keep state, so it stays with the catalogs.

## 2026-12-08 — The monster's strike is AttackHero

A command name starts with its verb. The actor is left off when only one kind of piece can do the action. Only a monster strikes a hero, so the class is `AttackHero`, in `src/combat/attack-hero.ts`. It still rolls when the monster misses. Moving command classes into `src/commands/` comes later.

## 2026-12-08 — A missed swing is HeroAttackFailed

The event fires when the hero's swing misses. `MonsterMissed` can read as the monster missing the hero. Event names keep whose action it was, because every listener hears every event with that name. The event is `HeroAttackFailed`, in `src/events/hero-attack-failed.ts`. `AttackHero` still listens for it and still rolls the monster's strike. Moving that listen out of `AttackHero` comes later.

## 2026-12-08 — Strike-back listens outside AttackHero

A command holds the domain logic and runs with one `call`. An event handler is a few lines that hears one event and calls that command. `AttackHero` no longer listens for `HeroAttackFailed`. `RespondToHeroAttackListener` hears the miss and calls `AttackHero.call`. The monster still rolls 2d6 on a miss. `HeroAttackedEventFactory` is a class whose only job is building the right wound event from that total, and the thresholds are unchanged.

## 2026-12-08 — One event bus

Publishers and listeners do not know each other. They share one `EventBus`. `GameContext` holds shared services only, the die and that bus, and never a command. A command's constructor takes that one `gameContext`, so every command has the same shape. `HeroAttackFailed` is the first event on the bus. The other events move in later small pull requests, and the last one drops `extends EventTarget`.

## 2026-12-08 — A kill is published on the bus

`MonsterKilled` rides the same event bus as the hero's miss. The fight publishes it there, and the cleared rooms, both card dealers, the fight result, and the end of the turn listen there. None of them has to know the fight object.

## 2026-12-08 — Stores are services on GameContext

The die, the event bus, and the save stores are injected through one `GameContext`, the way Angular injects services. Cleared rooms, dropped treasure, and secret doors read their store from that object. A session with no store passed in keeps its saves in memory. The entry file is what passes `localStorage`.

## 2026-12-08 — A kill has two treasure handlers

One event can have several side effects, and each side effect has its own handler. `ReclaimDroppedTreasure` gives back the cards dropped in that space and publishes `TreasureReclaimed` when there are any. `DiscoverNewTreasure` draws one card in a room and publishes `TreasureFound`. A chamber draws nothing. Neither handler calls the other, and neither depends on which one runs first. The board, the treasure decks, the hero's cards, and the dropped pile are services on `GameContext`, built when the session is prepared, so the wound drop and the reclaim handler share one dropped pile. Services inside `GameContext` take their own dependencies, and commands and handlers take `gameContext`.

## 2026-12-09 — Marking a room publishes RoomCleared

`ClearedRooms` keeps the cleared-room list and answers whether a space is on it. It takes `clearedRoomStore` directly and does not listen. App logic lives in commands. Event handlers are thin wrappers that only call a command. `MarkRoomCleared` records a space that was not already cleared and publishes `RoomCleared`. `MarkRoomClearedListener` hears `MonsterKilled` and calls that command. A second kill there publishes nothing more. Services inside `GameContext` take their own dependencies, and commands and handlers take `gameContext`.

## 2026-12-09 — Treasure on a kill is a command

App logic lives in commands. Event handlers are thin wrappers that only call a command. `ReclaimDroppedTreasure` gives back the cards dropped in a space and publishes `TreasureReclaimed` when there are any. `DiscoverNewTreasure` draws one card in a room and publishes `TreasureFound`. A chamber draws nothing. Each command's `execute` takes the space id, so a handler, a test, or a future screen can run it. `ReclaimDroppedTreasureListener` and `DiscoverNewTreasureListener` hear `MonsterKilled` and pass that space. Neither command calls the other.

## 2026-12-09 — A reclaimed card is a treasure card

`ReclaimedCard` was the same `{ name, gold }` shape as `TreasureCard`. `TreasureReclaimed` now carries the treasure cards themselves.

## 2026-12-09 — Found secret doors are a shared map

`SecretDoorsFound` is the map of each door to the players who found it. It lives on `GameContext` as `secretDoorsFound` and loads and saves through the discoverers repository. `SecretDoorDiscoveries` still answers one player's turn: whether they may search, and which finds stay shut until the next turn. It reads that shared map for the finds, and it writes only the turn record.

## 2026-12-09 — Forgetting secret doors is a command

`ForgetSecretDoors` clears one hero's finds on `secretDoorsFound` and that hero's saved turn record. `ForgetSecretDoorsListener` hears `HeroKilled` and calls the command. `HeroKilled` does not name a player, so the listener passes the same piece id the session already gives `SecretDoorDiscoveries`. A command publishes a past-tense event only when other app code listens for it.

## 2026-12-09 — Moving a wounded hero is a command

`SendHeroToStart` moves the hero to Start after a kill or a serious wound. `RetreatHeroToCorridor` moves them to the nearest empty corridor after a light wound. Open secret doors for that retreat are `secretDoors.usable()`, passed in when the wound happens. Each listener only calls its command. `SafeSpaceFinder` and `HeroRelocationListener` are gone. These commands publish nothing, because nothing else listens for that move.

## 2026-12-09 — A piece's space is stored on the board

`boardPositionStore` maps each piece id to the space it stands on. `writeBoardPositionToStore` changes one piece and leaves the others. The session writes that space when it opens, and a normal step writes it again when `moveHeroTo` stores the piece. `MoveHero` writes that space, publishes `SpaceLeft` for the space it left with cause `monsterAttack`, and publishes `PlayChanged` so the token is drawn again. It does not enter a room or end the turn. The session's piece still holds a space too, and `DungeonSession.pieceOnBoard` copies the stored space onto it. That copy is temporary until the session reads positions only from the store. A kill or a serious wound calls `MoveHero` for Start. A light wound calls it for the nearest empty corridor, using the stored space as the hero's current square. `moveHero` and `heroSpaceIdentifier` are gone. A clicked step still goes through `moveHeroTo`.

## 2026-12-09 — Reads go through queries and writes through commands

App code is a command or a query. `FindPieceLocation` reads one piece's space from the store. `ChangePieceLocation` writes one piece's space and publishes nothing, because nothing else listens for that write. The repository functions stay under those two. A normal step receives `ChangePieceLocation` and calls it.

## 2026-12-09 — A move publishes HeroMoved

`ChangePieceLocation` reads the space the piece is leaving, writes the new one, and publishes `HeroMoved` with both spaces and the cause. It publishes nothing when the piece had no space yet, so opening the session does not look like a move. A kill, a serious wound, and a light wound call that command with cause `monsterAttack`. A normal step calls it with cause `step` and still publishes `PlayChanged` so the token is drawn again. `MoveHero` and `SpaceLeft` are gone. `PlayOverlay` also redraws when it hears `HeroMoved`, so a kill, a serious wound, and a light wound draw the token on the new space. A search, a new turn, and a fight still redraw on `PlayChanged`.

## 2026-12-09 — The board redraws on the event that happened

`PlayChanged` is gone. `PlayOverlay` redraws when it hears `HeroMoved`, `TurnBegan`, or `TurnEnded`. Those already fire on the session. A step beside an unfound secret door ends the turn after the hero moves, so `TurnEnded` clears the glow. A search records the door before the turn ends, so that same redraw shows a found door. The next turn starts with `TurnBegan`, and the glow comes back. A skipped turn publishes nothing. The turn was already over, so the screen does not change.

## 2026-12-09 — A step beside an unfound secret door ends the turn

`moveHeroTo` no longer ends the turn. `StopAtUnfoundSecretDoor` hears `HeroMoved` and ignores a monster attack. `HeroMoved` names the piece that moved. `SpaceBordersSecretDoor` opens that piece's secret doors and calls `unfoundSecretDoorsBeside`. A door seeded at the start and a door found by searching are already in the door store, so the new record sees them. When a door is still unfound, `EndTurn` ends the turn. It records that the turn is over and publishes `TurnEnded` on the session. `Turn` no longer ends itself. The turn, and the session event target that `TurnEnded` is sent on, are required fields on the game context. The turn is built first, with that same target.

## 2026-12-09 — Bordering secret doors are a query

`ListSecretDoorsBorderingSpace` reads the board and lists the secret doors on the edge of one space, with each door once. It does not know who found a door or whether this turn already searched. `SecretDoorDiscoveries.canSearch` answers that. The play, the search, and the step that ends the turn all ask the query and then keep only the doors that player can still search. `unfoundSecretDoorsBeside` is gone.

## 2026-12-09 — The snapshot is HeroTurnState

Play was a vague name. `HeroTurnState` says what it is: the current hero's state this turn. That is its space, the step counts that glow, the secret doors it can still search, the secret doors it has found, and whether the turn has ended. `currentHeroTurnState` builds it, and `DungeonSession.heroTurnState` returns it.

## 2026-12-09 — Feature names are not folder names

Folders are named by role. A feature name such as movement or combat is not a folder. The features themselves are listed in `docs/features.md`. `move-hero-to.ts` now lives with the commands, `current-hero-turn-state.ts` with the queries, and `wall-separated-space-pairs.ts` with the catalogs. The `list-*` files stay in `src/movement/` until their own changes.

## 2026-12-09 — Two list functions are queries

`listConnectedSpaceIdentifiers` and `listReachableSpaceIdentifiers` only read. They now live in `src/queries/`, with their tests.

## 2026-12-09 — The five-space walk is a query

`listSpacesAHeroCanMoveTo` and `listMoveStepCounts` only read the board. They now live in `src/queries/`, with the tests that call them. The neighbor list stays in `src/movement/` for now.

## 2026-12-09 — Step counts are listed, not moved

`listMoveStepCounts` started with two verbs, so it was unclear whether the function listed counts or moved the hero. The file is already about hero moves, so the name is `listStepCounts`.

## 2026-12-09 — Step numbers stay in the debug tools

The glow only needs the spaces a hero can move to. `HeroTurnState` keeps that set and no longer keeps a step count for each one. `OverlayDrawn` no longer carries those counts. The debug labels call `listStepCounts` from the board, the hero's space, the found doors on the overlay, and the cleared rooms the session already exposes. The session grows no method for this. A door found this turn is known, but the hero cannot step through it yet, so a label can count that step before the next turn.

## 2026-12-09 — The movement folder is gone

Folders are named by role. `src/movement/` is empty and removed. The neighbor list only reads the board, so it is a query, and its test moved with it. The `SecretDoor` type now lives in `src/models/` because it is a game model, not a query.

## 2026-12-09 — The nearest empty corridor is a query

The nearest-empty-corridor lookup only reads the board, so it lives in `src/queries/`.

## 2026-12-09 — AttackHero is a command

`AttackHero` changes game state, so it lives in `src/commands/`.

## 2026-12-09 — The hero's attack is a command

The hero's attack changes game state, so it lives in `src/commands/`.

## 2026-12-09 — Fight supplies are gone

`openFightSupplies` only handed back a monster deck and the hero's attack, so the session builds those itself. There is no separate attack flag, because an attack always ends the turn. The turn ends on `BattleConcluded`, after the monster's strike back, not on `HeroAttackFailed`.

## 2026-12-09 — The turn panel listens for the turn

The Next turn button was waiting for the board to repaint. It hears `TurnEnded` and `TurnBegan` itself. The search panel and the debug step labels already redraw on `OverlayDrawn`, so they read `heroTurnState().turnHasEnded` instead of keeping their own copy. `OverlayDrawn` no longer carries that flag.

## 2026-12-09 — BeginTurn owns starting a turn

`Turn` only remembers whether the turn has ended and whether the next one is skipped. `BeginTurn` uses up a skipped turn without an event, or marks the turn begun and publishes `TurnBegan` on the event bus. The Next turn button runs that command.

## 2026-12-09 — The combat folder is empty

`src/combat/` was a feature folder. Mounting the fight and the attack sentence are display, so they live in `src/rendering/`. Dropping treasure changes the hero's cards, so `TreasureDrop` lives in `src/commands/`. The fight behavior tests moved with the overlay, into `test/rendering/`.

## 2026-12-10 — The turns folder is empty

Folders are named by role, never by feature. `Turn` only holds state, so it lives in `src/models/`. The Next turn button is display, so it lives in `src/rendering/`. Its test moved with it.

## 2026-12-10 — The players and pieces folders are empty

These only hold state, so they live in models. `SeatedPlayer` is the pawn, the class, and the treasure. `Piece` is who, what kind, and which space. The Hero starts as that record on the Main Staircase. Their tests moved with them.

## 2026-12-10 — The session folder is empty

Preparing the session builds the game at startup, so it lives in factories. `prepareDungeonSession` wires the board, the decks, the listeners, and one `GameContext`. `DungeonSession` calls it. There is no `test/session/` folder.

## 2026-12-10 — The secret-doors folder is empty

- Queries: the find rule and the list of doors a player has found are reads.
- Commands: searching rolls the die and records the result.
- Models: the turn's discoveries, the door identity helpers, and the die only hold state.
- Rendering: the search panel, its controls, and the found-door marks are display.

## 2026-12-10 — SecretDoorDiscoveries only holds this turn

The model remembers whether this player already searched and which finds stay shut. The turn-record repository saves that record and loads it back. Searching writes the record after it changes the turn. `ResetSecretDoorTurn` clears it, and a listener runs that command when `TurnBegan` is heard.

## 2026-12-10 — Each turn is a new Turn

`Turn` holds only that turn: whether it has ended, whether the player searched for a secret door, and the secret doors found this turn. It has no rules and publishes nothing. `turnsToSkip` lasts across turns, so it moved onto `SeatedPlayer`.

The current turn is saved under `dungeon.turn`. That replaces `dungeon.secret-door-turn-records`. Searching writes it. Ending the turn writes it and publishes `TurnEnded`. A reload reads that turn back and does not start another one. `BeginTurn` is what replaces it: a normal begin saves a new turn that has not ended and publishes `TurnBegan`. A skipped begin saves a new turn that has ended and publishes nothing. A new turn is ended only in that skip.

`SecretDoorDiscoveries` keeps who found which doors. The caller passes the current `Turn` into the methods that need this turn's search. `ResetSecretDoorTurn` is gone. `SkipNextTurn` adds one to `turnsToSkip`. Its listener only calls that command.

## 2026-12-14 — A miss is MonsterSurvived

Renamed `HeroAttackFailed` to `MonsterSurvived` so event names say what happened. It pairs with `MonsterKilled`, the way the monster's strike ends in results like `HeroKilled`, `HeroSeriouslyWounded`, and `HeroLightlyWounded`.

## 2026-12-15 — A map of the design patterns

`docs/design-patterns.md` names each pattern this game already uses, what it is for, and a real file to open. New code can follow those same shapes.

## 2026-12-15 — Commands run with one method name

Commands run with one method name, `call`, because it is short and easy to say. `AttackHero` and `HeroAttackMonster` already use it. This PR moves `BeginTurn`. The `execute` commands follow in small PRs.

`SkipNextTurn`, `MarkRoomCleared`, and `DiscoverNewTreasure` now use `call`.

`ReclaimDroppedTreasure`, `ForgetSecretDoors`, and `SendHeroToStart` now use `call`.

`RetreatHeroToCorridor` and `EndTurn` now use `call`.

`ChangePieceLocation` now uses `call`, so every command runs with `call`.

The remaining queries now also run with `call`, so commands and queries share one short method name.

## 2026-12-16 — The secret-door stop is a command

`StopAtSecretDoor` decides whether a step beside an unfound secret door ends the turn, so `StopAtUnfoundSecretDoor` stays a thin listener.

## 2026-12-16 — StopAtSecretDoor loads its helpers when it needs them

`StopAtSecretDoor` keeps only the game context. The field is declared on the class, and the constructor assigns `this.gameContext = gameContext`. It does not build `SpaceBordersSecretDoor` or `EndTurn` there. Those are created inside ordinary private methods, `spaceBordersSecretDoorQuery()` and `endTurnCommand()`, and only when `call` needs them. They are methods, not getters. `call` names each one, then uses that local, so the meaning of each step stays on its own line.

## 2026-12-16 — Searchable secret doors are their own query

`ListAdjacentSecretDoors` lists the secret doors beside a space. `SearchableSecretDoors` keeps only the ones that piece can still search on this turn. `StopAtSecretDoor` asks both, and ends the turn when a step still has a searchable door. `SpaceBordersSecretDoor` was only used for that check, so that wrapper is gone. `ListSecretDoorsBorderingSpace` is now `ListAdjacentSecretDoors`.

## 2026-12-16 — SearchableSecretDoors reads the turn and the finds

`SearchableSecretDoors` reads `turn` and `secretDoorsFound` directly. It no longer goes through `SecretDoorDiscoveries`.

## 2026-12-16 — Saving a secret-door search is its own command

`SaveSecretDoorSearch` records that this turn searched. When the roll finds the door, it writes that find on `secretDoorsFound` and keeps the door shut until the next turn, the same way `SecretDoorDiscoveries.recordSearch` did. `searchSecretDoor` calls this command and passes the piece that searched. `SecretDoorDiscoveries` still answers the other questions.

## 2026-12-16 — Usable secret doors are their own query

`UsableSecretDoors` lists the secret doors a piece found on an earlier turn. A door found during this turn stays off that list until the next turn. The hero's move and the retreat after a light wound ask this query. `SecretDoorDiscoveries.usable` remains for the callers that have not moved yet.

## 2026-12-16 — Known secret doors are their own query

`KnownSecretDoors` lists every secret door a piece has found, including one found this turn. `UsableSecretDoors` and `SaveSecretDoorSearch` ask it, and the hero's turn state uses it for the doors already found. `secretDoorsFound` keeps the map. `SecretDoorDiscoveries.known` remains for the callers that have not moved yet.

## 2026-12-16 — Whether a secret door can be searched is its own query

`CanSearchSecretDoor` answers no when the turn has ended, when this turn already searched, or when that piece has already found the door. Otherwise it answers yes. `SearchableSecretDoors` asks it for each door, and the secret-door roll asks it for the door beside the piece. `SecretDoorDiscoveries` is still in the game for the callers that have not moved yet.

## 2026-12-16 — SecretDoorDiscoveries is gone

Every question it answered now has its own command or query. `CanSearchSecretDoor`, `KnownSecretDoors`, `UsableSecretDoors`, and `SaveSecretDoorSearch` read the turn and `secretDoorsFound` directly. The class is gone.

## 2026-12-16 — SecretDoorsFound does not touch storage

`SecretDoorsFound` holds the map of who found each door. It no longer reads or writes the store. `prepareDungeonSession` and the test context load that map with `readSecretDoorDiscoverersFromStore`. `SaveSecretDoorSearch` and `ForgetSecretDoors` write it back with `writeSecretDoorDiscoverersToStore`, the same way commands save `Turn`.

## 2026-12-16 — HeroTurnPresenter builds the turn snapshot

`HeroTurnPresenter` lives in `src/presenters/` because it bundles several queries into one snapshot for the screen. It is not a single game-rule query. `DungeonSession.heroTurnState` asks it for the hero's space, the spaces they can move to, the secret doors they can still search, the secret doors they have found, and whether the turn has ended.

## 2026-12-17 — Searching a secret door is one command

`searchSecretDoor` rolled the die and saved the result. `recordSecretDoorSearch` then ended the turn and published the roll. Those two steps were one player action, so `SearchSecretDoor` does both. `characterFindsSecretDoor` is still the die rule.

## 2026-12-17 — The discoverers helper is gone

`listDoorsFoundByPlayer` only walked the map of who found each door. That map already lives on `SecretDoorsFound`, so `doorsFoundBy` does the walk. `KnownSecretDoors` asks `doorsFoundBy`. The helper file is gone.

## 2026-12-17 — SecretDoorsFound lives with the repositories

A model is one game thing, such as a `SecretDoor` or a hero. `SecretDoorsFound` is the in-memory collection of those finds: it adds a finder, removes one, and looks doors up. That is a repository's job, so the class now lives in `src/repositories/`. The save file is still `secret-door-discoverers-repository.ts`.

## 2026-12-17 — The collection is SecretDoorsFoundRepository

The class is now `SecretDoorsFoundRepository`, so the name matches the folder. `GameContext` still calls the field `secretDoorsFound`, the same way it calls the other collections `clearedRooms` and `droppedTreasure`. The save file is still `secret-door-discoverers-repository.ts`.

## 2026-12-17 — The secret-door die rule stays inside the search

`characterFindsSecretDoor` was only called by `SearchSecretDoor`. The roll check is now a private method on that command, so the stray function file is gone from `src/queries/`.

## 2026-12-17 — The nearest empty corridor is a query

`nearestEmptyCorridorIdentifier` is now `NearestEmptyCorridor`. It keeps the board and answers with `call`. `RetreatHeroToCorridor` asks it for the light-wound retreat.

## 2026-12-17 — Neighbor steps are a query

`listNeighborSpacesAHeroCanStepTo` is now `NeighborSpacesAHeroCanStepTo`. It keeps the board and answers with `call`. A secret door opens only after that door has been found, in either direction.

## 2026-12-17 — Reachable spaces answer with step counts

`listReachableSpaceStepCounts` is now `ReachableSpacesQuery`. It keeps `ReachableSpacesRules` and answers with `call`. Callers that only need the space names build a set from those step counts. `listReachableSpaceIdentifiers` is gone.

## 2026-12-17 — Connected spaces are a query

`listConnectedSpaceIdentifiers` is now `ConnectedSpacesQuery`. It keeps the neighbor lookup and answers with `call`. The start space is always in the set. Spaces with no path from the start are left out.

## 2026-12-18 — Spaces a hero can move to are a query

`listSpacesAHeroCanMoveTo` and `listStepCounts` are now `SpacesAHeroCanMoveToQuery`. It keeps the board and answers with `call`, which returns the step counts. Callers that only need the space names build a set from those counts. `heroMoveReachabilityRules` stays so a longer walk, such as the nearest empty corridor, can use the same rules.

## 2026-12-18 — A door list includes a door

`listHasDoor` is now `includesDoor`. It still answers whether a secret-door list already holds that door, in either direction.

## 2026-12-18 — A secret door is immutable

`SecretDoor` fields cannot be reassigned. `copyDoor` is gone, and callers store the door itself. `includesDoor` lives on `src/models/secret-door.ts`. Saving a door as an `A|B` key is `SecretDoorSerializer`. `src/models/secret-door-list.ts` is gone.

## 2026-12-18 — Secret-door queries end in Query

`KnownSecretDoors` is now `KnownSecretDoorsQuery`. `UsableSecretDoors` is now `UsableSecretDoorsQuery`. `SearchableSecretDoors` is now `SearchableSecretDoorsQuery`. Each still answers with `call`.

## 2026-12-18 — The remaining queries end in Query

`CanSearchSecretDoor` is now `CanSearchSecretDoorQuery`. `ListAdjacentSecretDoors` is now `AdjacentSecretDoorsQuery`. `FindPieceLocation` is now `PieceLocationQuery`. `NearestEmptyCorridor` is now `NearestEmptyCorridorQuery`. `NeighborSpacesAHeroCanStepTo` is now `NeighborSpacesAHeroCanStepToQuery`. Each still answers with `call`.

## 2026-12-18 — One-shot commands build fresh collaborators

`SearchSecretDoor` and `RetreatHeroToCorridor` no longer keep collaborator commands and queries on fields. Each call builds a fresh one, then asks it with `call`.

## 2026-12-18 — Event handlers are registered in one place

`prepareDungeonSession` asks `registerEventHandlers` to turn the listeners on. The factory still builds the session. The listener order is unchanged.

## 2026-12-18 — Debug tool tests live under test

The tests that sat beside `src/debug-tools/` now live in `test/debug-tools/`. They still check the same behavior.

## 2026-12-18 — Rendering tests live under test

The tests that sat beside `src/rendering/` now live in `test/rendering/`. They still check the same behavior.

## 2026-12-18 — Board tests live under test

The tests that sat beside `src/board/` now live in `test/board/`. They still check the same behavior.

## 2026-12-18 — Card tests live under test

The tests that sat beside `src/cards/` now live in `test/cards/`. They still check the same behavior.

## 2026-12-18 — Tests and test support live under test

The script tests now live in `test/scripts/`. The helpers that sat in `src/test-support/` now live in `test/support/`. Vitest looks only under `test/`.

## 2026-12-18 — Monster card events use the event bus

`MonsterCardDealer` publishes `MonsterCardDrawn`, `MonsterCardReturned`, and `MonsterCardReplayed` on the event bus. `MonsterCardOverlay` publishes `CardRevealed` there too. Neither class is an event target.

## 2026-12-18 — Combat and turn-end events use the event bus

The monster's strike, a treasure drop, and the end of a turn now publish on the event bus. Listeners hear `HeroKilled`, `HeroSeriouslyWounded`, `HeroLightlyWounded`, `HeroStunned`, `HeroUnharmed`, `TreasureDropped`, and `TurnEnded` there. `HeroAttackMonster` no longer extends `EventTarget`.

## 2026-12-18 — Every game event uses the event bus

Movement, room entry, and secret-door searches now publish on the event bus. Board drawing and overlay drawing publish there too, because those listeners used the session as their event target. `DungeonSession` is no longer an event target. `GameContext` keeps the bus and drops the old `events` field.

## 2026-12-18 — Card presenters, overlays, and preview leave the cards folder

The card presenters, overlays, and debug preview moved out of `src/cards/` into `src/presenters/`, `src/rendering/`, and `src/debug-tools/` to follow the role-folder rule. Lookup and the monster-card dealer stay in `src/cards/` for the next change.

## 2026-12-18 — The cards folders are gone

`src/cards/` and `test/cards/` are deleted. The two card lookup helpers are now query classes: `MonsterCardAssetsQuery` and `TreasureCardImageQuery`. `MonsterCardDealer` lives with the other event handlers.

## 2026-12-18 — Board models move into the models folder

Eleven board model and type files moved from `src/board/` into `src/models/`. Board queries, factories, and map data stay in `src/board/` for the next changes.

## 2026-12-18 — Board lookups become query classes

Four board lookup helpers moved out of `src/board/` and became query classes in `src/queries/`: `SpaceQuery`, `SpacePlacementQuery`, `SpacesByKindQuery`, and `OccupiedLevel1RoomQuery`. Their tests live in `test/queries/`. Hover text formats a space the caller already has, so that helper is `SpacePresenter` in `src/presenters/`, with its test in `test/presenters/`. Map data, board building, and the remaining `src/board/` files stay for the next change.

## 2026-12-19 — Traced-space expansion moves into the factories folder

`expand-traced-space.ts` moved from `src/board/` to `src/factories/`, and its test moved from `test/board/` to `test/factories/`. It turns a traced space into a board space or a placement. Map data, board building, and the other remaining `src/board/` files stay for the next change.

## 2026-12-19 — Space builders move into the factories folder

`createRoom` and `createSpace` moved from `src/models/space.ts` into `src/factories/space-factory.ts`, so the model file stays pure data types.

## 2026-12-19 — Placement builder moves into the factories folder

`createSpacePlacement` moved from `src/models/space-placement.ts` into `src/factories/space-placement-factory.ts`, so the model file stays pure data types.

## 2026-12-19 — Connection builder moves into the factories folder

`createConnection` moved from `src/models/connection.ts` into `src/factories/connection-factory.ts`, so the model file stays pure data types.

## 2026-12-23 — Start-space lookup becomes a query class

The start-space lookup left `src/board/start-space-identifier.ts` and became `StartSpaceIdentifierQuery` in `src/queries/`. `SendHeroToStart` asks that query for the start identifier. The old function file is gone.

## 2026-12-23 — SendHeroToStart spells out its constructor

`SendHeroToStart` writes its `gameContext` field in the class and assigns it in the constructor, so the field is not hidden in the parameter list. The piece-location command is created inside `call`, because that command is used once.

## 2026-12-23 — Every command spells out its constructor

The remaining seven commands now declare `gameContext` as a field and assign it in the constructor. No command hides a field in its constructor's parameter list anymore.

## 2026-12-24 — Debug tools spell out their constructors

The four debug tools that still used constructor parameter shorthand now declare their fields and assign them in the constructor. No class in `src/debug-tools/` hides a field in its constructor's parameter list anymore.

## 2026-12-24 — Event handlers spell out their constructors

The six event handlers that still used constructor parameter shorthand now declare `gameContext` as a field and assign it in the constructor. No class in `src/event-handlers/` hides a field in its constructor's parameter list anymore.

## 2026-12-24 — Event handlers create a command when the event happens

Ten event handlers no longer build a command in the constructor or keep it on a field. A command is used once, so each handler creates it where the event arrives and calls it there.

## 2026-12-24 — Commands and queries are created when they are needed

`ChangePieceLocation` and `DungeonSession` no longer keep a command or query on a field, and the session no longer caches the secret-door search command. A command or query is used once, so each one is created where it is called. The hero turn presenter stays long-lived, as decided earlier.

## 2026-12-24 — The attack command is created when Attack is clicked

The fight panel no longer receives a `HeroAttackMonster` built at session start. A command is used once, so the panel creates it when Attack is clicked and throws it away after the roll.

## 2026-12-24 — The treasure drop command is created when the hero is hurt

`TreasureDropListener` no longer keeps a `TreasureDrop` built at startup. A command is used once, so the listener creates it when a hero-harm event arrives and calls it there.

## 2026-12-24 — TreasureDrop runs with call

`TreasureDrop` used `apply` while every other command uses `call`. The method is now `call`, so every command runs the same way. The drop itself is unchanged.

## 2026-12-24 — MoveHeroTo is a command class

`moveHeroTo` was the last command that was a plain function. It is now `MoveHeroTo`, created when the hero moves and run with `call`. The move still places the piece, writes the location, then publishes `RoomEntered` when that room needs a fight.

## 2026-12-24 — Models spell out their constructors

`DroppedTreasure` and `ClearedRooms` now declare their store fields and assign them in the constructor. No class in `src/models/` hides a field in its constructor's parameter list anymore.

## 2026-12-24 — Presenters spell out their constructors

`TreasureCardPresenter` and `MonsterCardPresenter` now declare their overlay fields and assign them in the constructor. No class in `src/presenters/` hides a field in its constructor's parameter list anymore.

## 2026-12-24 — The board builder lives in factories

`buildBoard` makes a board, so it belongs with the other functions that build models. The file is now `src/factories/board-factory.ts`, next to `connection-factory.ts` and `space-factory.ts`. The live map, its layout, `index.ts`, and `map-data/` are still in `src/board/`.

## 2026-12-24 — The unused board index is gone

`src/board/index.ts` only passed along exports from other files, and nothing imported it. Callers import each file directly. `dungeon-board.ts`, `dungeon-layout.ts` and `map-data/` are still in `src/board/`.

## 2026-12-24 — The map data lives in catalogs

The traced map data is a fixed list the game reads, like the card decks, so it now lives in `src/catalogs/map-data/`, with its tests in `test/catalogs/map-data/`. Only `dungeon-board.ts` and `dungeon-layout.ts` are still in `src/board/`.

## 2026-12-24 — The board layout lives in catalogs

`dungeonLayout` says where each space sits on the board and never changes during a game, so it now lives in `src/catalogs/dungeon-layout.ts`, next to the map data it is made from. Only `dungeon-board.ts` is still in `src/board/`.

## 2026-12-24 — The live board lives in catalogs

`dungeonBoard` is the one printed board, made from the map data, and it never changes during a game, so it now lives in `src/catalogs/dungeon-board.ts`, next to the layout and the map data. `src/board/` is gone: it was named for a feature, and folders in `src/` are named for a role.

## 2026-12-24 — The board tests live in catalogs

The tests for the live board and its map moved from `test/board/` to `test/catalogs/`, because test folders mirror `src/`. They check the same behavior.

## 2026-12-24 — The cleared rooms list lives in repositories

`ClearedRooms` is a list the game adds to and looks things up in, and it saves itself, so it now lives in `src/repositories/cleared-rooms.ts`, next to `cleared-room-repository.ts`, which reads and writes the saved text. `src/models/` is for single game things, like a piece or a turn.

## 2026-12-24 — The dropped treasure piles live in repositories

`DroppedTreasure` holds the piles of treasure left on the board. The game adds cards to it and picks them up again, and it saves itself, so it now lives in `src/repositories/dropped-treasure.ts`, next to `dropped-treasure-repository.ts`, which reads and writes the saved text.

## 2026-12-24 — The box outline lives in factories

`boxOutline` takes a position and a size and returns the four corners of a rectangle in one call. That makes it a factory function, so it now lives in `src/factories/box-outline-factory.ts`, next to `space-placement-factory.ts`. It is not a builder: a builder puts something together over several steps and hands it over at the end.

## 2026-12-24 — Pieces are made in factories

`createPiece` and `placePieceOnSpace` each make a `Piece` in one call, so they now live in `src/factories/piece-factory.ts`. `placePieceOnSpace` does not change the piece it is given; it returns a new one standing on the new space. `src/models/piece.ts` holds only the `Piece` type.

## 2026-12-24 — The hero's treasure is saved

The hero's cards used to live only in memory, so a refresh lost all the gold while the rooms stayed cleared. Now `SaveHeroTreasureListener` hears `TreasureFound`, `TreasureDropped`, and `TreasureReclaimed`, and runs the `SaveHeroTreasure` command. The cards are saved under `dungeon.hero-treasure` and read back when the game loads. `HeroTreasure` does not know about storage. The commands that change the cards do not save them; they only publish what happened.

## 2026-12-24 — The hero stays put after a refresh

The hero's space was already saved under `board.positions`, but loading the game wrote the Main Staircase over it every time. Now `SavedSpaceQuery` looks for the saved space first, and the hero is placed on the starting space only when nothing is saved or the saved space is no longer on the board.

## 2026-12-24 — The monster in play is saved

The monster the hero is facing used to live only inside `MonsterCardDealer`, so a refresh forgot it. Now it sits on the game context as `monsterInPlay`, and `SaveMonsterInPlayListener` runs the `SaveMonsterInPlay` command each time a monster card is drawn, replayed, or returned. It is saved under `dungeon.monster-in-play`. `mustFight` is true for a card that was just drawn and false once a new turn has begun, because the hero may then walk away. Nothing reads the saved monster yet; bringing it back after a refresh is the next change.

## 2026-12-24 — The monster comes back after a refresh

Refreshing in the middle of a fight used to let the hero skip the monster. Now `RestoreMonsterInPlay` runs once the monster card listeners are ready. `SavedMonsterInPlayQuery` gives it the saved monster only when the hero is still standing in that monster's space. The command takes that card out of the fresh deck, so the same card can't be drawn twice, and publishes `MonsterCardReplayed`. The event now carries `mustFight`, so a monster the hero has just met still blocks the board, and one the hero may walk away from does not. If the turn is already over, the monster is only remembered, and the next turn shows its card, so a refresh never gives a second attack.

## 2026-12-24 — The treasure decks are saved

Every refresh used to build full treasure decks, so a card the hero already held, or had dropped in a room, could be drawn a second time. Now `SaveTreasureDecks` saves the cards still available in each deck whenever a treasure is found, and `createTreasureDecks` loads them back in the same order. The first game, or a damaged save, gets freshly shuffled decks. Only the available cards are saved. Held and dropped cards already have their own saves, and a second list of them could disagree with the first. We chose this over rebuilding full decks and taking cards out, because a loaded deck needs no repair. Each level's cards are saved separately, so a card in more than one deck, such as the 500 gold Sack of Gold, is never taken from the wrong one.

## 2026-12-24 — New game resets the data stores and reloads the page

Everything is saved now, so a refresh always continued the same game and there was no way to start over. `StartNewGame` publishes `NewGameStarted`. `ResetDataStoresListener` hears it and runs `ResetDataStores`, which erases the saved game and publishes `DataStoresReset`. `ReloadPageListener` hears that second event and reloads the page. The reload waits for its own event because it must never run before the save is gone, and listener order should not decide that. The usual startup code then finds nothing saved and builds a fresh game, so there is no second copy of that setup to keep in step. Only this game's own keys are removed. Afterlight is served from the same web address and shares the browser's storage, so clearing everything would erase its saves too. A test fails if a new save is added without joining the list. The button asks first, because a new game can't be undone, and it sits under the board so it never covers it.

## 2026-12-24 — Level 2 monster cards come before Level 2 fights

Level 2 has five kinds of monster. Hobgoblins and Giant Lizard are also in Level 1, so they already had their numbers. The Evil Hero, Ghouls and Giant Spider now have their 1981 combat numbers, and a place on their card art where those numbers fit. Level 2 rooms still draw nothing, because the game has a single monster deck. Giving each level its own deck comes next, and then Level 2 rooms can use these cards. We added the cards on their own so each step stays small enough to check, and so the numbers can be compared with the printed list without any fight code in the way.

## 2026-12-24 — The monster deck lives on the game context

The monster deck used to be passed by hand from the session to the board, to the play overlay, to the monster fight, and then to the two classes that use it. The files in the middle never looked at it. It now sits on `GameContext` beside the treasure decks, and `MonsterCardDealer` and `RestoreMonsterInPlay` read it from there. The game plays the same. We did this before giving each level its own deck, so that change only has to touch the code that uses a deck.

## 2026-12-29 — DUN-232: Each dungeon level gets its own monster deck

DUN-232: Each dungeon level gets its own monster deck (MonsterDecks, keyed by level, like TreasureDecks). A monster drawn in a room goes back into the deck for that room's level. Level 2 is filled but its rooms do not draw yet; the next PR turns that on.

## 2026-12-29 — DUN-233: Level 2 rooms have fights

Entering an uncleared Level 2 room now draws from the Level 2 monster deck and starts a fight, the same way Level 1 rooms do. MonsterRoomQuery replaces OccupiedLevel1RoomQuery. The Cage Trap card is left out of the Level 2 deck until its own rule is built in the next PR.

## 2026-12-29 — DUN-234: The Cage Trap

The Cage Trap work is split into two pull requests. This first one adds the rule. The next one shows the card and its Roll button, and puts Cage Trap back in the Level 2 monster deck.

The 1981 rule is: roll one die, lose that many turns, then take a treasure if the hero was in a room. Jason confirmed the trap is treated like a killed monster: the card goes to the bottom of its level deck, and the room is marked cleared. The treasure now comes after the lost turns, matching the 1981 card.

Rolling publishes `HeroCaged`, with the number of turns and the space. Thin listeners each run one command. `SkipNextTurn` adds that many turns to skip, using the same skip count a light wound already uses. `CageHero` stores the room on the player. `MarkRoomCleared` marks the room. The dealer puts the card on the bottom of its level deck. `EndTurn` ends the turn, the same way a finished battle does. When those caged turns are used up, `BeginTurn` calls `ReleaseHeroFromCage` before `TurnBegan`. `ReleaseHeroFromCage` publishes `HeroReleasedFromCage` only when the hero was caged, then clears the stored room. `DiscoverNewTreasure` hears `HeroReleasedFromCage` and gives the room treasure. A light wound skip does not publish `HeroReleasedFromCage`. The roll does not call `HeroAttackMonster` and does not look up combat numbers.

## 2026-12-31 — DUN-235: Release the hero from the cage

The command and event that end a Cage Trap used a vague name built on the word free. They are now `ReleaseHeroFromCage` and `HeroReleasedFromCage`, so the names say exactly what happens. The event still pairs with its command. The game plays the same.

## 2026-12-31 — DUN-236: The Cage Trap card

The Level 2 monster deck now includes Cage Trap, so it holds eight cards. When that card is drawn, the game shows `cage-trap.jpg` and a Roll button, with no combat numbers and no clip. Roll calls `RollCageTrap`, which uses one die and publishes `HeroCaged`. The card then leaves the screen. The roll does not call `HeroAttackMonster`.

Whether a card is a trap is decided in one place: `TRAP_CARD_NAMES` and `IsTrapCardQuery`. The card picture uses the same name lookup as the monsters. The overlay shows a card when it has a picture, and the image alt is the card name.

## 2026-12-31 — DUN-237: Level 3 rooms have fights

Entering an uncleared Level 3 room now draws from the Level 3 monster deck and starts a fight, the same way Level 1 and Level 2 rooms do. The Level 3 deck holds ten cards: Evil Superhero twice, Gargoyle, Giant Snake, Giant Spider, Mummy, Ogre twice, and Werewolf twice. Slide Trap stays out until its own pull request. A kill gives a Level 3 treasure from the list already in the treasure catalog. A printed '-' means the monster is immune to that attack. It is stored as 13, because two dice cannot roll higher than 12, and the card shows `-`. Evil Superhero, Gargoyle, Giant Snake, Mummy, Ogre, and Werewolf art has no parchment stats panel, so those cards use parchment ink on the default caption bounds. Giant Spider already has its own parchment box.

## 2027-01-01 — DUN-238: Level 4 rooms have fights

Entering an uncleared Level 4 room now draws from the Level 4 monster deck and starts a fight, the same way Level 1, Level 2, and Level 3 rooms do. The Level 4 deck holds twelve cards: Evil Superhero twice, Giant, Giant Snake, Green Slime twice, Mummy twice, Troll twice, Werewolf, and Cage Trap. Slide Trap is not in the game. A kill gives a Level 4 treasure from the list already in the treasure catalog. Magic Sword and Crystal Ball stay gold-value cards. A Cage Trap in a Level 4 room already draws Level 4 treasure after release, because treasure uses the room's level. Giant, Green Slime, and Troll art has no parchment stats panel, so those cards use parchment ink on the default caption bounds. A printed '-' means the monster is immune to that attack.

## 2027-01-02 — DUN-239: Level 5 rooms have fights

Entering an uncleared Level 5 room now draws from the Level 5 monster deck and starts a fight, the same way Level 1 through Level 4 rooms do. The Level 5 deck holds thirteen cards: Black Pudding twice, Giant twice, Green Slime twice, Purple Worm twice, Troll twice, Vampire, and Witch twice. Chambers stay out, treasure powers stay gold-value cards, and Slide Trap is not in the game. A kill gives a Level 5 treasure from the list already in the treasure catalog. Black Pudding, Purple Worm, Vampire, and Witch art has no parchment stats panel, so those cards use parchment ink on the default caption bounds. A printed '-' means the monster is immune to that attack.

## 2027-01-02 — DUN-240: Level 6 rooms have fights

Entering an uncleared Level 6 room now draws from the Level 6 monster deck and starts a fight, the same way Level 1 through Level 5 rooms do. The Level 6 deck holds nine cards: Black Pudding, Blue Dragon twice, Evil Wizard twice, Purple Worm, Red Dragon, and Vampire twice. Chambers stay out, and treasure powers stay gold-value cards. A kill gives a Level 6 treasure from the list already in the treasure catalog. Each monster keeps one set of combat numbers, so Black Pudding, Purple Worm, and Vampire use the same numbers they already had on Level 5. Blue Dragon, Evil Wizard, and Red Dragon art has no parchment stats panel, so those cards use parchment ink on the default caption bounds. A printed '-' means the monster is immune to that attack. MonsterRoomQuery now treats every room on levels 1 through 6 as a fight room, because every printed room is on one of those levels.

## 2027-01-02 — DUN-241: Combat values live one file per monster

Each monster's combat numbers now live in their own file under `src/catalogs/monster-combat-values/`. The lookup and the `MonsterCombatValues` type stay in `src/catalogs/monster-combat-values.ts`. `IMMUNE` lives in `src/catalogs/immune.ts`, so a per-monster file can use the named constant without importing the lookup module. One file per monster is easier to find and easier to add. The numbers did not change.

## 2027-01-02 — DUN-242: The hero can win the game

A hero wins when they finish a move on Start holding at least their class's gold: Elf 10,000, Hero 10,000, Superhero 20,000, Wizard 30,000. The gold is the existing treasure total. `HeroMoved` runs `ClaimVictory`, which asks `HeroHasWonQuery` and publishes `GameWon` when the hero has won. The overlay says who won and with how much gold. New game stays available.

## 2027-01-02 — DUN-243: A click closes the treasure card

After a room kill the gold card stayed on the board until the next turn or a move. The overlay had no click. A click on that overlay now closes it. The next turn and a move still close it as well. The Next turn button was already above the card, so the game could still go on.

## 2027-01-02 — DUN-244: A click closes the monster card after the fight

After a fight the monster card stayed until the next turn, a cage, or a move. A click now closes it once the fight result is showing. The result starts hidden, so a click before the roll leaves Roll and Skip working. A cage trap still needs that roll. The next turn still closes the card.
