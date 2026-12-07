import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sectionTitle = "What this does and why";

function isHeading(line: string): boolean {
  const trimmed = line.trim();
  const heading = trimmed.startsWith("#");
  return heading;
}

function readHeadingText(line: string): string {
  const trimmed = line.trim();
  const text = trimmed.replace(/^#+\s*/, "");
  return text;
}

export function readReleaseNotesSection(body: string): string | undefined {
  const lines = body.split("\n");
  let start: number | undefined;
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined) {
      continue;
    }
    if (isHeading(line) === false) {
      continue;
    }
    if (readHeadingText(line) !== sectionTitle) {
      continue;
    }
    start = index;
    break;
  }
  if (start === undefined) {
    return undefined;
  }
  const sectionLines: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (line === undefined) {
      continue;
    }
    if (isHeading(line)) {
      break;
    }
    sectionLines.push(line);
  }
  const joined = sectionLines.join("\n");
  const section = joined.trim();
  if (section.length === 0) {
    return undefined;
  }
  return section;
}

function main(): void {
  const body = readFileSync(0, "utf8");
  const section = readReleaseNotesSection(body);
  if (section === undefined) {
    return;
  }
  process.stdout.write(section);
}

const entryPath = process.argv[1];
if (entryPath !== undefined) {
  const entryUrl = pathToFileURL(resolve(entryPath)).href;
  if (import.meta.url === entryUrl) {
    main();
  }
}
