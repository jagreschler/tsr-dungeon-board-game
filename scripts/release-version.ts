import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readAppVersion } from "../appVersion.ts";

const squashSubject = /\(#(\d+)\)\s*$/;
const mergeSubject = /^Merge pull request #(\d+)\b/;

export function pullRequestNumber(subject: string): number | undefined {
  const squashMatch = subject.match(squashSubject);
  const mergeMatch = subject.match(mergeSubject);
  const match = squashMatch === null ? mergeMatch : squashMatch;
  if (match === null) {
    return undefined;
  }
  const digits = match[1];
  if (digits === undefined) {
    return undefined;
  }
  return Number(digits);
}

export function releaseVersion(packageVersion: string, pullRequest: number): string {
  const segments = packageVersion.split(".");
  const major = segments[0];
  if (major === undefined || major.length === 0) {
    throw new Error("Package version has no major number");
  }
  const minor = String(pullRequest);
  const version = `${major}.${minor}.0`;
  return version;
}

function main(): void {
  const subject = process.argv[2];
  if (subject === undefined) {
    throw new Error("Commit subject is required");
  }
  const pullRequest = pullRequestNumber(subject);
  if (pullRequest === undefined) {
    return;
  }
  const packageVersion = readAppVersion();
  const version = releaseVersion(packageVersion, pullRequest);
  process.stdout.write(`${version}\n`);
}

const entryPath = process.argv[1];
if (entryPath !== undefined) {
  const entryUrl = pathToFileURL(resolve(entryPath)).href;
  if (import.meta.url === entryUrl) {
    main();
  }
}
