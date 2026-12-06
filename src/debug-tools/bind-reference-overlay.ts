import {
  appendReferenceOverlay,
  referenceOverlayFileIsPresent,
  referenceOverlayHref,
} from "./append-reference-overlay.ts";
import { listen } from "../events/listen.ts";
import { ReferenceImageLoaded } from "../events/reference-image-loaded.ts";

export type OverlayFileIsPresent = () => Promise<boolean>;

type OverlayState = {
  group: SVGGElement | undefined;
  visible: boolean;
  showing: boolean;
};

export function bindReferenceOverlay(
  svg: SVGSVGElement,
  isLocal: boolean,
  overlayFileIsPresent: OverlayFileIsPresent = referenceOverlayFileIsPresent,
): () => void {
  if (isLocal === false) {
    return () => {};
  }

  const overlay: OverlayState = {
    group: undefined,
    visible: false,
    showing: false,
  };
  let loadedHref: string | undefined;

  const onKeyDown = (event: KeyboardEvent) => {
    void toggleOverlay(svg, overlay, overlayFileIsPresent, loadedHref, event);
  };
  const onReferenceImageLoaded = (event: ReferenceImageLoaded) => {
    loadedHref = hrefFromLoadedImage(event);
    if (loadedHref === undefined) {
      return;
    }
    setOverlayImageHref(overlay.group, loadedHref);
  };

  window.addEventListener("keydown", onKeyDown);
  const stopHearingImage = listen(
    svg,
    ReferenceImageLoaded,
    onReferenceImageLoaded,
  );
  return () => {
    window.removeEventListener("keydown", onKeyDown);
    stopHearingImage();
  };
}

async function toggleOverlay(
  svg: SVGSVGElement,
  overlay: OverlayState,
  overlayFileIsPresent: OverlayFileIsPresent,
  loadedHref: string | undefined,
  event: KeyboardEvent,
): Promise<void> {
  if (event.repeat === true || isToggleKey(event) === false) {
    return;
  }

  if (overlay.visible === true) {
    const group = overlay.group;
    if (group !== undefined) {
      group.setAttribute("display", "none");
    }
    svg.removeAttribute("data-reference-overlay-visible");
    overlay.visible = false;
    return;
  }

  if (overlay.showing === true) {
    return;
  }

  overlay.showing = true;
  try {
    await showOverlay(svg, overlay, overlayFileIsPresent, loadedHref);
  } finally {
    overlay.showing = false;
  }
}

function isToggleKey(event: KeyboardEvent): boolean {
  if (event.key !== "b" && event.key !== "B") {
    return false;
  }

  return event.ctrlKey === false && event.metaKey === false && event.altKey === false;
}

async function showOverlay(
  svg: SVGSVGElement,
  overlay: OverlayState,
  overlayFileIsPresent: OverlayFileIsPresent,
  loadedHref: string | undefined,
): Promise<void> {
  if (overlay.group === undefined) {
    const present =
      loadedHref !== undefined || (await overlayFileIsPresent());
    if (present === false) {
      return;
    }

    overlay.group = appendReferenceOverlay(
      svg,
      loadedHref ?? referenceOverlayHref(),
    );
  }

  overlay.group.removeAttribute("display");
  svg.setAttribute("data-reference-overlay-visible", "true");
  overlay.visible = true;
}

function hrefFromLoadedImage(event: ReferenceImageLoaded): string | undefined {
  if (event.href === "") {
    return undefined;
  }
  return event.href;
}

function setOverlayImageHref(
  group: SVGGElement | undefined,
  href: string,
): void {
  if (group === undefined) {
    return;
  }
  const image = group.querySelector("image");
  if (image === null) {
    return;
  }
  image.setAttribute("href", href);
}
