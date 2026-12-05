export const EVENT_SPACE_LEFT = "SpaceLeft";

export type SpaceLeftDetail = {
  spaceIdentifier: string;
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
  };
  return detail;
}
