export function spaceIdentifierFrom(event: Event): string | undefined {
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
  return value.spaceIdentifier;
}

export function overlayElements(
  event: Event,
): { svg: SVGSVGElement; overlay: SVGGElement } | undefined {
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
  if ("svg" in value === false || "overlay" in value === false) {
    return undefined;
  }
  if ((value.svg instanceof SVGSVGElement) === false) {
    return undefined;
  }
  if ((value.overlay instanceof SVGGElement) === false) {
    return undefined;
  }
  return { svg: value.svg, overlay: value.overlay };
}
