import { describe, expect, it } from "vitest";
import { BREVO_DEFAULT_BASE_URL, brevoBaseUrl, emailConfig, emailEnabled } from "./config";

describe("réglages de l'envoi d'e-mails (allumé ou éteint)", () => {
  it("éteint sans clé, même avec une adresse d'expédition", () => {
    expect(emailConfig({ EMAIL_FROM: "contact@example.fr" })).toEqual({ enabled: false, reason: "cle-absente" });
    expect(emailEnabled({ BREVO_API_KEY: "  ", EMAIL_FROM: "contact@example.fr" })).toBe(false);
    expect(emailEnabled({})).toBe(false);
  });

  it("éteint avec une clé mais sans adresse d'expédition valable", () => {
    expect(emailConfig({ BREVO_API_KEY: "xkeysib-test" })).toEqual({ enabled: false, reason: "expediteur-absent" });
    expect(emailConfig({ BREVO_API_KEY: "xkeysib-test", EMAIL_FROM: "pas-une-adresse" })).toEqual({ enabled: false, reason: "expediteur-absent" });
  });

  it("allumé avec la clé et l'expéditeur ; nom ImmoPilot par défaut, adresse Brevo officielle", () => {
    expect(emailConfig({ BREVO_API_KEY: "xkeysib-test", EMAIL_FROM: "contact@example.fr" })).toEqual({
      enabled: true,
      apiKey: "xkeysib-test",
      baseUrl: BREVO_DEFAULT_BASE_URL,
      from: { email: "contact@example.fr", name: "ImmoPilot" },
    });
    const named = emailConfig({ BREVO_API_KEY: "k", EMAIL_FROM: "a@b.fr", EMAIL_FROM_NAME: "Agence\nTest " + "x".repeat(80) });
    expect(named.enabled && named.from.name).toHaveLength(70);
    expect(named.enabled && named.from.name.includes("\n")).toBe(false);
  });

  it("BREVO_BASE_URL n'accepte qu'un faux serveur local : la clé ne part jamais ailleurs que chez Brevo", () => {
    expect(brevoBaseUrl("http://127.0.0.1:3303/v3")).toBe("http://127.0.0.1:3303/v3");
    expect(brevoBaseUrl("http://localhost:3998/v3/")).toBe("http://localhost:3998/v3");
    for (const bad of ["https://evil.example/v3", "http://127.0.0.1.evil.example/v3", "http://10.0.0.1/v3", "ftp://localhost/v3", "", undefined]) {
      expect(brevoBaseUrl(bad), String(bad)).toBe(BREVO_DEFAULT_BASE_URL);
    }
  });
});
