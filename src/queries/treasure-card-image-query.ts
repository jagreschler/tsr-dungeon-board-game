const SECRET_DOOR_SLUG = "secret-door";

export class TreasureCardImageQuery {
  call(name: string): string {
    const slug = treasureSlug(name);
    const base = import.meta.env.BASE_URL;
    return `${base}cards/${slug}.jpg`;
  }
}

function treasureSlug(name: string): string {
  if (name === "Secret Door Card") {
    return SECRET_DOOR_SLUG;
  }
  const trimmed = name.trim();
  const lower = trimmed.toLowerCase();
  return lower.replace(/\s+/g, "-");
}
