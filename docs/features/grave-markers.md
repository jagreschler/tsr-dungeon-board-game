# Grave markers

A room whose monster has been killed shows a small brown grave marker in the middle of the room: a stone with a cross. It is drawn when the kill happens, and it is already on the board if that room was cleared before the picture was drawn. A chamber never gets one. The marker is only the picture. Walking through a cleared room, and drawing no card there, is already how movement works.

Cleared rooms are saved through `clearedRoomStore` on `GameContext`. The live game uses `localStorage`, so a reload keeps the marker.

## Files

- `src/rendering/grave-markers.ts` listens for `RoomCleared` and paints when the overlay is drawn.
- `src/rendering/append-grave-marker.ts` draws one marker on a room.
- `src/rendering/place-board.ts` starts that drawing before the first picture.
- `src/models/cleared-rooms.ts` is the list it reads, from `clearedRoomStore` on `GameContext`. The fight and movement rules are unchanged.
- `src/rendering/killing-a-room-monster-shows-a-grave-marker.test.ts` proves a room kill.
- `src/rendering/cleared-room-shows-a-grave-marker-on-load.test.ts` proves a room cleared before the board is drawn.
