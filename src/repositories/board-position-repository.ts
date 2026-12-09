export const BOARD_POSITIONS_STORAGE_KEY = "board.positions";

export type BoardPositionStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type BoardPositions = {
  [pieceIdentifier: string]: string;
};

type StoredBoardPositions = {
  positions: BoardPositions;
};

export function readBoardPositionsFromStore(
  store: BoardPositionStore,
): BoardPositions {
  const raw = store.getItem(BOARD_POSITIONS_STORAGE_KEY);
  if (raw === null || raw === "") {
    const empty: BoardPositions = {};
    return empty;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const empty: BoardPositions = {};
    return empty;
  }

  const stored = validateStoredBoardPositions(parsed);
  return stored.positions;
}

export function writeBoardPositionToStore(
  store: BoardPositionStore,
  pieceIdentifier: string,
  spaceIdentifier: string,
): void {
  const positions = readBoardPositionsFromStore(store);
  positions[pieceIdentifier] = spaceIdentifier;
  writeBoardPositionsToStore(store, positions);
}

export function writeBoardPositionsToStore(
  store: BoardPositionStore,
  positions: BoardPositions,
): void {
  const stored: StoredBoardPositions = {
    positions: copyPositions(positions),
  };
  store.setItem(BOARD_POSITIONS_STORAGE_KEY, JSON.stringify(stored));
}

function validateStoredBoardPositions(parsed: unknown): StoredBoardPositions {
  if (typeof parsed !== "object" || parsed === null) {
    const empty: StoredBoardPositions = { positions: {} };
    return empty;
  }

  const record = parsed as { positions?: unknown };
  const stored: StoredBoardPositions = {
    positions: validatePositions(record.positions),
  };
  return stored;
}

function validatePositions(value: unknown): BoardPositions {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    const empty: BoardPositions = {};
    return empty;
  }

  const positions: BoardPositions = {};
  for (const [pieceIdentifier, spaceIdentifier] of Object.entries(value)) {
    if (pieceIdentifier === "") {
      continue;
    }
    if (typeof spaceIdentifier !== "string" || spaceIdentifier === "") {
      continue;
    }
    positions[pieceIdentifier] = spaceIdentifier;
  }
  return positions;
}

function copyPositions(positions: BoardPositions): BoardPositions {
  const copy: BoardPositions = {};
  for (const [pieceIdentifier, spaceIdentifier] of Object.entries(positions)) {
    if (pieceIdentifier === "") {
      continue;
    }
    if (spaceIdentifier === "") {
      continue;
    }
    copy[pieceIdentifier] = spaceIdentifier;
  }
  return copy;
}
