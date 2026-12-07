import { afterEach, describe, expect, it } from "vitest";
import { readAppVersion } from "../appVersion.ts";

const VERSION = ".app-version";

afterEach(() => {
  document.body.replaceChildren();
});

describe("app version", () => {
  it("shows the version on the page", async () => {
    document.body.append(page());
    await import("../src/main.ts");

    const version = document.querySelector(VERSION);
    expect(version).toBeInstanceOf(HTMLElement);
    if ((version instanceof HTMLElement) === false) {
      throw new Error("missing app version");
    }
    expect(version.textContent).toBe(`v${readAppVersion()}`);
  });
});

function page(): HTMLElement {
  const main = document.createElement("main");
  main.id = "app";
  return main;
}
