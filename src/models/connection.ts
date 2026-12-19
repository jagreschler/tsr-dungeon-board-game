export type ConnectionKind = "open" | "door" | "secretDoor";

export type Connection = {
  fromSpaceIdentifier: string;
  toSpaceIdentifier: string;
  kind: ConnectionKind;
};
