export function clickSpace(svg: SVGSVGElement, spaceIdentifier: string): void {
  const highlight = svg.querySelector(
    `[data-move-highlight='${spaceIdentifier}']`,
  );
  if (highlight === null) {
    throw new Error("room highlight is missing");
  }
  highlight.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

export function clickIfPresent(selector: string): void {
  const control = document.querySelector(selector);
  if (control === null) {
    return;
  }
  control.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

export function clickRequired(selector: string): void {
  const control = document.querySelector(selector);
  if (control === null) {
    throw new Error(`missing ${selector}`);
  }
  control.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}
