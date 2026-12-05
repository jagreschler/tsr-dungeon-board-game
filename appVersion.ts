import { readFileSync } from "node:fs";
import { join } from "node:path";

export function readAppVersion(): string {
  const releaseVersion = process.env.RELEASE_VERSION;
  if (releaseVersion !== undefined && releaseVersion.length > 0) {
    return releaseVersion;
  }
  const packagePath = join(process.cwd(), "package.json");
  const packageText = readFileSync(packagePath, "utf8");
  const packageJson = JSON.parse(packageText) as {
    version: string;
  };
  return packageJson.version;
}
