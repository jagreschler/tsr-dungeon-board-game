import type { Connection, ConnectionKind } from "../models/connection.ts";

export function createConnection(
  fromSpaceIdentifier: string,
  toSpaceIdentifier: string,
  kind: ConnectionKind,
): Connection {
  return {
    fromSpaceIdentifier,
    toSpaceIdentifier,
    kind,
  };
}
