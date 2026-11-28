import { describe, expect, it } from "vitest";
import { isPlatformAdmin, platformAdminEmails } from "./access";

describe("administrateurs de la plateforme", () => {
  it("lit une liste séparée par des virgules, en minuscules, sans espaces ni valeurs invalides", () => {
    expect([...platformAdminEmails(" Fondateur@Test.invalid , associe@test.invalid,, pas-une-adresse ,a@b")]).toEqual([
      "fondateur@test.invalid",
      "associe@test.invalid",
    ]);
  });

  it("reconnaît une adresse de la liste quelle que soit la casse", () => {
    const list = "fondateur@test.invalid,associe@test.invalid";
    expect(isPlatformAdmin("fondateur@test.invalid", list)).toBe(true);
    expect(isPlatformAdmin("FONDATEUR@test.INVALID", list)).toBe(true);
    expect(isPlatformAdmin(" associe@test.invalid ", list)).toBe(true);
  });

  it("refuse toute autre adresse, une adresse voisine ou une liste vide", () => {
    const list = "fondateur@test.invalid";
    for (const email of ["autre@test.invalid", "fondateur+x@test.invalid", "fondateur@test.invalid.exemple.fr", "xfondateur@test.invalid", "", null, undefined]) {
      expect(isPlatformAdmin(email, list)).toBe(false);
    }
    expect(isPlatformAdmin("fondateur@test.invalid", "")).toBe(false);
    expect(isPlatformAdmin("fondateur@test.invalid", " , ")).toBe(false);
  });
});
