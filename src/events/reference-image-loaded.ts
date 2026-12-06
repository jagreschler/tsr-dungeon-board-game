export const EVENT_REFERENCE_IMAGE_LOADED = "ReferenceImageLoaded";

export class ReferenceImageLoaded extends Event {
  constructor(
    readonly href: string,
    readonly width: number,
    readonly height: number,
  ) {
    super(EVENT_REFERENCE_IMAGE_LOADED);
  }
}
