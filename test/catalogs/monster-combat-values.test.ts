import { describe, expect, it } from "vitest";
import { monsterCombatValues } from "../../src/catalogs/monster-combat-values.ts";

describe("monsterCombatValues", () => {
  it("returns the 1981 Goblins numbers", () => {
    const values = monsterCombatValues("Goblins");

    expect(values?.name).toBe("Goblins");
    expect(values?.lightning).toBe(6);
    expect(values?.fireball).toBe(2);
    expect(values?.wizard).toBe(5);
    expect(values?.superhero).toBe(2);
    expect(values?.hero).toBe(4);
    expect(values?.elf).toBe(3);
  });

  it("returns the 1981 Hobgoblins numbers", () => {
    const values = monsterCombatValues("Hobgoblins");

    expect(values?.name).toBe("Hobgoblins");
    expect(values?.lightning).toBe(3);
    expect(values?.fireball).toBe(3);
    expect(values?.wizard).toBe(6);
    expect(values?.superhero).toBe(3);
    expect(values?.hero).toBe(5);
    expect(values?.elf).toBe(4);
  });

  it("returns the 1981 Giant Lizard numbers", () => {
    const values = monsterCombatValues("Giant Lizard");

    expect(values?.name).toBe("Giant Lizard");
    expect(values?.lightning).toBe(2);
    expect(values?.fireball).toBe(2);
    expect(values?.wizard).toBe(5);
    expect(values?.superhero).toBe(2);
    expect(values?.hero).toBe(4);
    expect(values?.elf).toBe(5);
  });

  it("returns the 1981 Giant Rats numbers", () => {
    const values = monsterCombatValues("Giant Rats");

    expect(values?.name).toBe("Giant Rats");
    expect(values?.lightning).toBe(7);
    expect(values?.fireball).toBe(2);
    expect(values?.wizard).toBe(6);
    expect(values?.superhero).toBe(3);
    expect(values?.hero).toBe(4);
    expect(values?.elf).toBe(5);
  });

  it("returns the 1981 Skeleton numbers", () => {
    const values = monsterCombatValues("Skeleton");

    expect(values?.name).toBe("Skeleton");
    expect(values?.lightning).toBe(2);
    expect(values?.fireball).toBe(2);
    expect(values?.wizard).toBe(6);
    expect(values?.superhero).toBe(3);
    expect(values?.hero).toBe(4);
    expect(values?.elf).toBe(5);
  });

  it("returns undefined for an unknown monster", () => {
    expect(monsterCombatValues("Owlbear")).toBe(undefined);
  });

  it.each([
    ["Evil Hero", 4, 5, 6, 5, 7, 8],
    ["Ghouls", 3, 3, 6, 4, 6, 5],
    ["Giant Spider", 4, 3, 5, 4, 6, 6],
    ["Evil Superhero", 7, 7, 8, 7, 9, 10],
    ["Gargoyle", 4, 13, 6, 5, 6, 7],
    ["Giant Snake", 5, 6, 9, 6, 8, 10],
    ["Mummy", 13, 3, 8, 8, 10, 11],
    ["Ogre", 5, 4, 8, 6, 9, 8],
    ["Werewolf", 9, 8, 7, 7, 9, 9],
    ["Giant", 9, 6, 10, 9, 11, 10],
    ["Green Slime", 6, 13, 11, 10, 11, 12],
    ["Troll", 13, 7, 8, 8, 10, 9],
    ["Black Pudding", 13, 5, 12, 12, 12, 13],
    ["Purple Worm", 6, 8, 12, 10, 11, 12],
    ["Vampire", 10, 10, 9, 8, 10, 12],
    ["Witch", 10, 10, 5, 9, 11, 11],
    ["Blue Dragon", 13, 7, 12, 10, 12, 13],
    ["Evil Wizard", 11, 11, 7, 11, 12, 13],
    ["Red Dragon", 8, 13, 12, 11, 13, 13],
  ])(
    "returns the 1981 %s numbers",
    (name, lightning, fireball, wizard, superhero, hero, elf) => {
      const values = monsterCombatValues(name);

      expect(values === undefined).toBe(false);
      if (values === undefined) {
        return;
      }
      expect(values.name).toBe(name);
      expect(values.lightning).toBe(lightning);
      expect(values.fireball).toBe(fireball);
      expect(values.wizard).toBe(wizard);
      expect(values.superhero).toBe(superhero);
      expect(values.hero).toBe(hero);
      expect(values.elf).toBe(elf);
    },
  );
});
