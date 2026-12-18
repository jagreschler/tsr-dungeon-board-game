import type { BoardBox } from "../models/board-grid.ts";
import type { OutlinePoint } from "../models/traced-space.ts";
import { fitChamberLabel } from "./chamber-label-fit.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

const LABEL_FILL = "#2b2118";

export function appendChamberLabel(
  group: SVGGElement,
  printedName: string,
  box: BoardBox,
  outline: OutlinePoint[] = [],
): void {
  const fitted = fitChamberLabel(printedName, box, outline);
  const text = document.createElementNS(SVG_NAMESPACE, "text");
  text.setAttribute("text-anchor", "middle");
  text.setAttribute("fill", LABEL_FILL);
  text.setAttribute("font-size", String(fitted.fontSize));
  text.setAttribute("font-family", "Georgia, serif");
  text.setAttribute("data-printed-name", printedName);

  for (let index = 0; index < fitted.lines.length; index += 1) {
    const line = fitted.lines[index] ?? "";
    const span = document.createElementNS(SVG_NAMESPACE, "tspan");
    const y = fitted.firstBaseline + index * fitted.lineHeight;
    span.setAttribute("x", String(fitted.centerX));
    span.setAttribute("y", String(y));
    span.textContent = line;
    text.append(span);
  }

  group.append(text);
}
