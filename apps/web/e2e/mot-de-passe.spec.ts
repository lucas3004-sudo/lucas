/**
 * Sans clé Brevo (cas de cette suite), l'envoi d'e-mails est éteint (D-076) : la page « Mot de passe
 * oublié » l'explique, aucune route d'envoi ne fonctionne, et l'inscription connecte tout de suite
 * comme avant. Les e-mails eux-mêmes sont testés par playwright.emails.config.ts (faux serveur Brevo).
 */
import { expect, test } from "@playwright/test";

const run = Date.now().toString(36);

test("sans clé Brevo : la récupération par e-mail est annoncée comme pas encore ouverte, rien n'est envoyé", async ({ page, baseURL }) => {
  await page.goto("/connexion");
  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(page).toHaveURL(/\/mot-de-passe-oublie$/);
  await expect(page.getByRole("heading", { name: "Mot de passe oublié" })).toBeVisible();
  await expect(page.getByText("La récupération du mot de passe par e-mail n'est pas encore ouverte sur ce site.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Recevoir le lien" })).toHaveCount(0);

  await page.goto("/nouveau-mot-de-passe?token=abcdefghijklmnopqrstuvwx");
  await expect(page.getByText("La récupération du mot de passe par e-mail n'est pas encore ouverte sur ce site.")).toBeVisible();
  await expect(page.getByLabel("Nouveau mot de passe", { exact: true })).toHaveCount(0);

  const headers = { origin: baseURL! };
  const reset = await page.request.post("/api/auth/request-password-reset", { data: { email: `personne-${run}@test.invalid` }, headers });
  expect(reset.status()).toBe(400);
  expect((await reset.json()).code).toBe("RESET_PASSWORD_DISABLED");
  const verify = await page.request.post("/api/auth/send-verification-email", { data: { email: `personne-${run}@test.invalid` }, headers });
  expect(verify.status()).toBe(400);
  expect((await verify.json()).code).toBe("VERIFICATION_EMAIL_NOT_ENABLED");
});

test("sans clé Brevo : l'inscription connecte tout de suite, sans confirmation d'adresse (comportement d'avant)", async ({ page }) => {
  await page.goto("/inscription");
  await page.getByLabel("Nom et prénom").fill("Sans Courriel");
  await page.getByLabel("Adresse e-mail professionnelle").fill(`sans-email-${run}@test.invalid`);
  await page.getByLabel("Mot de passe").fill("motdepasse-de-test-1234");
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByRole("heading", { name: "Créer l'espace de votre agence" })).toBeVisible();
  await expect(page.getByText("Un e-mail vient d'être envoyé")).toHaveCount(0);
});
