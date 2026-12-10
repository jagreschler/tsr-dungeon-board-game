export function monsterAttackLabel(detail: {
  heroTotal: number;
  total: number;
  words: string;
}): string {
  const heroLine = `You missed (${detail.heroTotal})`;
  const monsterLine = `${detail.words} (${detail.total})`;
  return `${heroLine}. ${monsterLine}`;
}
