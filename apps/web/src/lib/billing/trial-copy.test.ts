import { TRIAL_DAYS } from "@immopilot/domain";
import { describe, expect, it } from "vitest";
import { trialCopy } from "./trial-copy";

describe("trialCopy", () => {
  it("annonce la carte demandée et l'absence de débit pendant l'essai quand le paiement est activé", () => {
    const c = trialCopy(true);
    expect(TRIAL_DAYS).toBe(7);
    expect(c.sentence).toContain("7 jours");
    expect(c.sentence).toContain("Carte bancaire demandée");
    expect(c.sentence).toContain("aucun débit avant la fin de l'essai");
    expect(c.faq).toContain("résilier avant");
  });

  it("ne parle pas de carte tant que le paiement n'est pas activé", () => {
    const c = trialCopy(false);
    for (const text of [c.line, c.sentence, c.faq]) {
      expect(text).toContain("7 jours");
      expect(text.toLowerCase()).not.toContain("carte");
      expect(text).not.toContain("14");
    }
  });
});
