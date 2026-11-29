import { describe, expect, it } from "vitest";
import { nextFromCallback, safeNext, verifyCallbackPath } from "./paths";

const INVITATION = "/invitation/22222222-2222-4222-8222-222222222222";

describe("pages de suite des liens reçus par e-mail", () => {
  it("accepte seulement la liste fermée", () => {
    for (const ok of ["/agence/nouvelle", "/app", "/app/securite", INVITATION]) expect(safeNext(ok)).toBe(ok);
    for (const bad of ["https://evil.example", "//evil.example", "/app/../fondateur", "/invitation/abc", "/fondateur", "", null, undefined]) {
      expect(safeNext(bad), String(bad)).toBe("/agence/nouvelle");
    }
  });

  it("adresse de retour du lien de confirmation, relue sans fuite", () => {
    expect(verifyCallbackPath(INVITATION)).toBe(`/adresse-confirmee?suite=${encodeURIComponent(INVITATION)}`);
    expect(nextFromCallback(verifyCallbackPath(INVITATION))).toBe(INVITATION);
    expect(nextFromCallback("/app/securite")).toBe("/app/securite");
    expect(nextFromCallback("https://evil.example/app")).toBe("/app");
    expect(nextFromCallback("/adresse-confirmee?suite=https%3A%2F%2Fevil.example")).toBe("/agence/nouvelle");
    expect(nextFromCallback(null)).toBe("/agence/nouvelle");
  });
});
