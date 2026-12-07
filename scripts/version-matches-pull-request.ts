import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readAppVersion } from "../appVersion.ts";

export function readPullRequestNumber(eventText: string): number {
  const parsed: unknown = JSON.parse(eventText);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Pull request event is not an object");
  }
  const record = parsed as Record<string, unknown>;
  const pullRequest = record.pull_request;
  if (typeof pullRequest !== "object" || pullRequest === null) {
    throw new Error("Pull request event has no pull request");
  }
  const pullRequestRecord = pullRequest as Record<string, unknown>;
  const number = pullRequestRecord.number;
  if (typeof number !== "number") {
    throw new Error("Pull request event has no number");
  }
  return number;
}

export function formatPackageVersion(pullRequestNumber: number): string {
  const version = `0.${String(pullRequestNumber)}.0`;
  return version;
}

export function findVersionMismatch(
  packageVersion: string,
  pullRequestNumber: number,
): string | undefined {
  const expected = formatPackageVersion(pullRequestNumber);
  if (packageVersion === expected) {
    return undefined;
  }
  const message = `package.json version is ${packageVersion}, expected ${expected}`;
  return message;
}

function main(): void {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (eventPath === undefined || eventPath.length === 0) {
    throw new Error("GITHUB_EVENT_PATH is required");
  }
  const eventText = readFileSync(eventPath, "utf8");
  const pullRequestNumber = readPullRequestNumber(eventText);
  const packageVersion = readAppVersion();
  const mismatch = findVersionMismatch(packageVersion, pullRequestNumber);
  if (mismatch !== undefined) {
    throw new Error(mismatch);
  }
}

const entryPath = process.argv[1];
if (entryPath !== undefined) {
  const entryUrl = pathToFileURL(resolve(entryPath)).href;
  if (import.meta.url === entryUrl) {
    main();
  }
}
