/**
 * Tableau de bord du fondateur (D-074), de bout en bout :
 * - un visiteur ou un utilisateur ordinaire reçoit une page introuvable (la page ne se révèle pas) ;
 * - l'administrateur sans double authentification est invité à l'activer ; avec, il voit les chiffres ;
 * - une visite de la page d'accueil fait monter le compteur ; le logiciel (/app) et le tableau ne sont pas comptés.
 *
 * Le serveur doit avoir PLATFORM_ADMIN_EMAILS=fondateur-e2e@test.invalid (CI : .github/workflows/ci.yml).
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
import { totp } from "./helpers/totp";

test.describe.configure({ mode: "serial" });

const run = Date.now().toString(36);
const password = "motdepasse-de-test-1234";
const ADMIN_EMAIL = process.env.E2E_PLATFORM_ADMIN_EMAIL ?? "fondateur-e2e@test.invalid";
// Rôle de la bibliothèque d'authentification (schéma iam) : sert seulement à effacer le compte de test d'un essai précédent.
const AUTH_URL = process.env.E2E_DATABASE_URL_AUTH ?? process.env.DATABASE_URL_AUTH ?? "postgres://app_auth:dev_auth@127.0.0.1:54320/immopilot";
const ordinaryAgency = `Agence Ordinaire ${run}`;
const founderAgency = `Agence Fondatrice ${run}`;

async function signUpWithAgency(page: Page, name: string, email: string, agency: string) {
  await page.goto("/inscription");
  await page.getByLabel("Nom et prénom").fill(name);
  await page.getByLabel("Adresse e-mail professionnelle").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await page.getByLabel("Nom de l'agence", { exact: true }).fill(agency);
  await page.getByLabel(/J'accepte, au nom de l'agence/).check();
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page.getByText(/activez la double authentification/)).toBeVisible();
}

async function seriousViolations(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() =>
    Promise.all(document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime ?? Infinity)).map((a) => a.finished.catch(() => null))),
  );
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}) — ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
}

test("un visiteur ou un utilisateur ordinaire reçoit une page introuvable, et aucun lien n'y mène", async ({ page }) => {
  const anonymous = await page.goto("/fondateur");
  expect(anonymous?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();

  await signUpWithAgency(page, "Nina Ordinaire", `ordinaire-${run}@test.invalid`, ordinaryAgency);
  const member = await page.goto("/fondateur?periode=7");
  expect(member?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
  await expect(page.getByText("fondateur", { exact: false })).toHaveCount(0);

  await page.goto("/app");
  await expect(page.getByRole("heading", { name: /Bonjour Nina/ })).toBeVisible();
  await expect(page.locator('a[href^="/fondateur"]')).toHaveCount(0);
});

test("le fondateur : invitation sans double authentification, puis les chiffres ; une visite de l'accueil est comptée", async ({ page, browser }) => {
  test.setTimeout(150_000);
  const db = new pg.Client({ connectionString: AUTH_URL });
  await db.connect();
  try {
    await db.query(`DELETE FROM iam."user" WHERE email = $1`, [ADMIN_EMAIL]);
  } finally {
    await db.end();
  }

  // Le logiciel et le tableau du fondateur n'envoient jamais de visite.
  const beacons: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/api/v1/visite")) beacons.push((JSON.parse(r.postData() ?? "{}") as { p?: string }).p ?? "");
  });

  await signUpWithAgency(page, "Fanny Fondatrice", ADMIN_EMAIL, founderAgency);
  const invite = await page.goto("/fondateur");
  expect(invite?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Activez la double authentification" })).toBeVisible();
  await expect(page.getByText(ordinaryAgency)).toHaveCount(0);

  await page.getByRole("link", { name: "Activer la double authentification" }).click();
  await expect(page).toHaveURL(/\/app\/securite$/);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Activer la double authentification" }).click();
  const secret = (await page.getByTestId("totp-secret").textContent())!.trim();
  await page.getByLabel("Code de l'application").fill(await totp(secret));
  await page.getByRole("button", { name: "Terminer l'activation" }).click();
  await expect(page.getByText("Double authentification activée.", { exact: false })).toBeVisible();

  await page.goto("/fondateur?periode=7");
  await expect(page.getByRole("heading", { level: 1, name: "Tableau de bord du fondateur" })).toBeVisible();
  await expect(page.getByRole("link", { name: "7 jours" })).toHaveAttribute("aria-current", "page");
  for (const label of ["Visites du site", "Comptes créés", "Agences actives", "Essais en cours", "Abonnements payants", "Revenu mensuel estimé"]) {
    await expect(page.getByRole("region", { name: "Chiffres clés" }).getByText(label, { exact: true })).toBeVisible();
  }
  const agencies = page.getByRole("region", { name: "Liste des agences (défilable)" });
  await expect(agencies.getByRole("row", { name: new RegExp(founderAgency) })).toContainText("Essai en cours");
  await expect(agencies.getByRole("row", { name: new RegExp(ordinaryAgency) })).toContainText("Essai en cours");
  // Aucun e-mail ni nom d'utilisateur à l'écran.
  const text = await page.locator("main").innerText();
  expect(text).not.toContain("@");
  expect(text).not.toContain("Nina");
  expect(text).not.toContain("Fanny");

  // Une visite de la page d'accueil, depuis un autre navigateur (sans cookie de session).
  const homeVisits = async () => {
    const row = page.getByRole("list", { name: "Pages les plus vues" }).getByRole("listitem").filter({ hasText: /^Accueil/ });
    return (await row.count()) ? Number((await row.getByTestId("valeur").textContent())!.replace(/\D/g, "")) : 0;
  };
  const before = await homeVisits();
  const visitor = await browser.newContext({
    userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 essai-${run}`,
  });
  const home = await visitor.newPage();
  const sent = home.waitForResponse((r) => r.url().endsWith("/api/v1/visite") && r.request().method() === "POST");
  await home.goto("/");
  const response = await sent;
  expect(response.status()).toBe(204);
  expect(JSON.parse(response.request().postData() ?? "{}")).toEqual({ p: "/", r: null });
  expect(await visitor.cookies()).toEqual([]);
  expect(await home.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  await visitor.close();

  await expect.poll(async () => {
    await page.reload();
    return homeVisits();
  }).toBe(before + 1);

  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  expect(beacons.filter((p) => p.startsWith("/app") || p.startsWith("/fondateur"))).toEqual([]);

  // Accessibilité du tableau (WCAG 2.1 A et AA), en thème clair puis sombre.
  await page.goto("/fondateur?periode=30");
  expect(await seriousViolations(page)).toEqual([]);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  expect(await seriousViolations(page)).toEqual([]);
});
