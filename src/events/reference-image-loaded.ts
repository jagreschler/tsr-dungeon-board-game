export const EVENT_REFERENCE_IMAGE_LOADED = "ReferenceImageLoaded";

export class ReferenceImageLoaded extends Event {
  static readonly eventName = EVENT_REFERENCE_IMAGE_LOADED;

  constructor(
    readonly href: string,
    readonly width: number,
    readonly height: number,
  ) {
    super(ReferenceImageLoaded.eventName);
  }
}
