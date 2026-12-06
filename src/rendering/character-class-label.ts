import type { CharacterClass } from "../secret-doors/character-class.ts";

const characterClassLabels: Record<CharacterClass, string> = {
  elf: "Elf",
  hero: "Hero",
  superhero: "Superhero",
  wizard: "Wizard",
};

export function labelForCharacterClass(characterClass: CharacterClass): string {
  return characterClassLabels[characterClass];
}
