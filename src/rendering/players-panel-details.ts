import type { SeatedPlayer } from "../players/seated-player.ts";

export function playerDetails(player: SeatedPlayer): HTMLElement {
  const details = document.createElement("div");
  details.className = "players-panel-details";
  details.setAttribute("data-player-details", player.identifier);

  const goldLine = document.createElement("p");
  goldLine.className = "players-panel-gold";
  goldLine.textContent = `Gold ${player.treasure.goldTotal()}`;

  details.append(goldLine);
  details.append(heldTreasure(player));
  return details;
}

function heldTreasure(player: SeatedPlayer): HTMLElement {
  const cards = player.treasure.heldCards();
  if (cards.length === 0) {
    const empty = document.createElement("p");
    empty.className = "players-panel-empty";
    empty.textContent = "No treasure yet";
    return empty;
  }

  const list = document.createElement("ul");
  list.className = "players-panel-cards";
  for (const card of cards) {
    list.append(treasureCard(card.name, card.gold));
  }
  return list;
}

function treasureCard(name: string, gold: number): HTMLLIElement {
  const item = document.createElement("li");
  const article = document.createElement("article");
  article.className = "players-panel-card";
  article.setAttribute("data-player-treasure", "true");

  const nameLine = document.createElement("p");
  nameLine.className = "card-stats-name";
  nameLine.textContent = name;

  const goldLine = document.createElement("p");
  goldLine.className = "players-panel-card-gold";
  goldLine.textContent = `${gold} gold`;

  article.append(nameLine);
  article.append(goldLine);
  item.append(article);
  return item;
}
