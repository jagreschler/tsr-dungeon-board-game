import "./style.css";
import { DebugMode } from "./debug-tools/debug-mode.ts";
import { DebugTools } from "./debug-tools/debug-tools.ts";
import { openDungeon } from "./open-dungeon.ts";
import { placeBoard } from "./rendering/place-board.ts";
import { mountTurnPanel } from "./rendering/turn-panel.ts";
import { mountSecretDoorSearch } from "./secret-doors/mount-secret-door-search.ts";

const app = document.querySelector("#app");

if (!(app instanceof HTMLElement)) {
  throw new Error("Dungeon! is missing its #app element.");
}

const title = document.createElement("h1");
title.className = "title";
title.textContent = "Dungeon!";
app.append(title);

const debugMode = new DebugMode(window.location.search, import.meta.env.DEV);
const session = openDungeon(debugMode);
mountSecretDoorSearch(app, session);
mountTurnPanel(app, session);
if (debugMode.isOn() === true) {
  const debugTools = new DebugTools(debugMode);
  debugTools.listenForBoardEvents(session);
}
placeBoard(app, session);

const appVersion = document.createElement("p");
appVersion.className = "app-version";
appVersion.textContent = `v${__APP_VERSION__}`;
document.body.append(appVersion);
