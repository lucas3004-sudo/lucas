import { describe, expect, it } from "vitest";
import {
  escapeHtml,
  existingAccountEmail,
  invitationEmail,
  oneLine,
  passwordChangedEmail,
  resetPasswordEmail,
  verifyAddressEmail,
  type RenderedEmail,
} from "./templates";

const RESET = "https://immopilot.example/api/auth/reset-password/abc123?callbackURL=%2Fnouveau-mot-de-passe";
const all: [string, RenderedEmail, string][] = [
  ["réinitialisation", resetPasswordEmail({ url: RESET }), RESET],
  ["vérification", verifyAddressEmail({ url: "https://immopilot.example/api/auth/verify-email?token=t&callbackURL=%2F" }), "https://immopilot.example/api/auth/verify-email?token=t&callbackURL=%2F"],
  ["compte existant", existingAccountEmail({ signInUrl: "https://immopilot.example/connexion", resetUrl: "https://immopilot.example/mot-de-passe-oublie" }), "https://immopilot.example/connexion"],
  ["mot de passe modifié", passwordChangedEmail({ signInUrl: "https://immopilot.example/connexion", resetUrl: "https://immopilot.example/mot-de-passe-oublie" }), "https://immopilot.example/connexion"],
  ["invitation", invitationEmail({ url: "https://immopilot.example/invitation/1", agencyName: "Agence du Port", inviterName: "Iris Gérante", roleLabel: "Négociateur" }), "https://immopilot.example/invitation/1"],
];

describe("gabarits des e-mails", () => {
  it.each(all)("%s : sujet, version texte et version HTML, lien présent dans les deux", (_name, email, link) => {
    expect(email.subject.length).toBeGreaterThan(10);
    expect(email.text).toContain(link);
    expect(email.html).toContain(escapeHtml(link));
    expect(email.html).toMatch(/^<!doctype html>/);
    expect(email.html).toContain('lang="fr"');
    expect(email.text).not.toMatch(/<[a-z]/i);
    expect(email.text).toContain("Bonjour,");
  });

  it("style du site (D-075) : papier ivoire, encre, accent brique, sans dégradé ni image", () => {
    for (const [, email] of all) {
      expect(email.html).toContain("#f6f4ef");
      expect(email.html).toContain("#8e3420");
      expect(email.html).not.toMatch(/gradient|<img|<script/i);
    }
  });

  it("aucune donnée personnelle superflue : ni nom du destinataire, ni adresse e-mail dans le texte", () => {
    for (const [, email] of all) expect(email.text).not.toMatch(/[\w.-]+@[\w-]+\.\w+/);
  });

  it("durées annoncées : 30 minutes et usage unique (réinitialisation), 24 heures (confirmation), 7 jours (invitation)", () => {
    expect(all[0]![1].text).toContain("30 minutes et ne sert qu'une fois");
    expect(all[1]![1].text).toContain("24 heures");
    expect(all[4]![1].text).toContain("7 jours");
  });

  it("les noms saisis par les utilisateurs sont échappés et ramenés à une ligne", () => {
    const email = invitationEmail({
      url: "https://immopilot.example/invitation/1",
      agencyName: "<script>alert(1)</script>\r\nBcc: victime@example.fr",
      inviterName: 'Iris "<b>"',
      roleLabel: "Négociateur",
    });
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.html).toContain("Iris &quot;&lt;b&gt;&quot;");
    expect(email.subject).not.toMatch(/[\r\n]/);
    expect(email.subject.length).toBeLessThanOrEqual(120);
  });

  it("oneLine et escapeHtml", () => {
    expect(oneLine("  a\n\tb  ")).toBe("a b");
    expect(oneLine("x".repeat(100), 10)).toBe(`${"x".repeat(9)}…`);
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});
