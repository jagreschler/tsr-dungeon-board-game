export const EVENT_SPACE_LEFT = "SpaceLeft";

export type SpaceLeftCause = "step" | "monsterAttack";

export type SpaceLeftDetail = {
  spaceIdentifier: string;
  cause: SpaceLeftCause;
};

export function spaceLeftDetail(event: Event): SpaceLeftDetail | undefined {
  if ((event instanceof CustomEvent) === false) {
    return undefined;
  }
  const value: unknown = event.detail;
  if (typeof value !== "object") {
    return undefined;
  }
  if (value === null) {
    return undefined;
  }
  if ("spaceIdentifier" in value === false) {
    return undefined;
  }
  if (typeof value.spaceIdentifier !== "string") {
    return undefined;
  }
  const detail: SpaceLeftDetail = {
    spaceIdentifier: value.spaceIdentifier,
    cause: readCause(value),
  };
  return detail;
}

function readCause(value: object): SpaceLeftCause {
  if ("cause" in value && value.cause === "monsterAttack") {
    return "monsterAttack";
  }
  return "step";
}
