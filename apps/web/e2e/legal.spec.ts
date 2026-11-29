/**
 * Pages légales et acceptation des CGV et du contrat de traitement des données (D-077), de bout en bout :
 * - les cinq textes s'ouvrent depuis le pied de page de l'accueil et des pages publiques, avec le bandeau
 *   « version provisoire » et leur date de version ;
 * - à l'inscription, la phrase renvoie aux CGU et à la politique de confidentialité ;
 * - à la création d'une agence, la case est obligatoire (navigateur et serveur), et l'acceptation
 *   enregistrée apparaît dans « Paramètres » ;
 * - une agence existante sans acceptation n'est pas bloquée : son gérant est invité à accepter, un autre
 *   membre ne le peut pas ; sans formule, le gérant retrouve l'export de ses données sur « Abonnement ».
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "@playwright/test";
import pg from "pg";

const run = Date.now().toString(36);
const password = "motdepasse-de-test-1234";
// Rôle de la bibliothèque d'authentification (schéma iam) : sert à créer une agence « d'avant D-077 », sans acceptation.
const AUTH_URL = process.env.E2E_DATABASE_URL_AUTH ?? process.env.DATABASE_URL_AUTH ?? "postgres://app_auth:dev_auth@127.0.0.1:54320/immopilot";

const DOCS = [
  { link: "Mentions légales", path: "/mentions-legales", title: "Mentions légales" },
  { link: "CGU", path: "/cgu", title: "Conditions générales d'utilisation" },
  { link: "CGV", path: "/cgv", title: "Conditions générales de vente" },
  { link: "Confidentialité", path: "/confidentialite", title: "Politique de confidentialité" },
  { link: "Contrat de traitement des données", path: "/contrat-de-traitement", title: "Contrat de traitement des données personnelles" },
];
const VERSION = /Version du \d{1,2}(er)? [a-zéû]+ \d{4}/;
const ACCEPT = /J'accepte, au nom de l'agence/;

async function expectLegalPage(page: Page, doc: (typeof DOCS)[number]) {
  await expect(page).toHaveURL(new RegExp(`${doc.path}$`));
  await expect(page.getByRole("heading", { level: 1, name: doc.title })).toBeVisible();
  const banner = page.getByRole("note");
  await expect(banner).toContainText("Version provisoire, en cours de relecture juridique");
  await expect(banner).toContainText(VERSION);
  // Sommaire : chaque entrée mène à un article numéroté de la page.
  const toc = page.getByRole("navigation", { name: "Sommaire" }).getByRole("link");
  expect(await toc.count()).toBeGreaterThanOrEqual(5);
  const first = toc.first();
  const anchor = (await first.getAttribute("href"))!;
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${anchor}$`));
  await expect(page.locator(anchor).getByRole("heading", { level: 2 })).toHaveText(/^1\. /);
}

/** Violations graves ou critiques (WCAG 2.1 AA) de la page affichée, comme dans accessibilite.spec.ts. */
async function seriousViolations(page: Page) {
  await page.waitForLoadState("networkidle");
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${page.url()} : ${v.id} (${v.impact}) — ${v.help}`);
}

async function signUp(page: Page, name: string, email: string) {
  await page.goto("/inscription");
  await page.getByLabel("Nom et prénom").fill(name);
  await page.getByLabel("Adresse e-mail professionnelle").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByLabel("Nom de l'agence", { exact: true })).toBeVisible();
}

test("les textes légaux s'ouvrent depuis le pied de page de l'accueil et des pages publiques", async ({ page }) => {
  test.setTimeout(90_000);
  for (const doc of DOCS) {
    await page.goto("/");
    await page.getByRole("contentinfo").getByRole("navigation", { name: "Informations légales" }).getByRole("link", { name: doc.link, exact: true }).click();
    await expectLegalPage(page, doc);
    // Chaque texte renvoie aux autres, et garde le pied de page.
    await expect(page.getByRole("complementary", { name: "Les autres textes" }).getByRole("link")).toHaveCount(DOCS.length - 1);
  }

  // Connexion et inscription : les mêmes liens en bas de page.
  for (const path of ["/connexion", "/inscription"]) {
    await page.goto(path);
    const links = page.getByRole("navigation", { name: "Informations légales" }).getByRole("link");
    await expect(links).toHaveCount(DOCS.length);
    for (const doc of DOCS) await expect(links.filter({ hasText: doc.link }).first()).toHaveAttribute("href", doc.path);
  }
  await page.goto("/connexion");
  await page.getByRole("navigation", { name: "Informations légales" }).getByRole("link", { name: "CGV", exact: true }).click();
  await expectLegalPage(page, DOCS[2]!);

  // Inscription : la phrase d'acceptation renvoie aux CGU et à la politique de confidentialité.
  await page.goto("/inscription");
  const notice = page.getByText("En créant un compte, vous acceptez les");
  await expect(notice).toContainText("CGU et la politique de confidentialité");
  await expect(notice.getByRole("link", { name: "CGU" })).toHaveAttribute("href", "/cgu");
  await expect(notice.getByRole("link", { name: "politique de confidentialité" })).toHaveAttribute("href", "/confidentialite");

  // Les prix des CGV sont ceux de la grille (le texte lit les formules du logiciel).
  await page.goto("/cgv");
  const plans = page.getByRole("region", { name: "Formules, prix mensuels hors taxes et quotas" });
  for (const [plan, price] of [["Investisseur", "19 € HT"], ["Solo", "59 € HT"], ["Pro", "99 € HT"], ["Agency", "249 € HT"]] as const) {
    await expect(plans.getByRole("row", { name: new RegExp(`^${plan}`) })).toContainText(price);
  }
  await expect(page.getByText("2,00 € HT les 100 échanges")).toBeVisible();
});

test("création d'agence : la case est obligatoire, l'acceptation est enregistrée et visible dans Paramètres", async ({ page }) => {
  test.setTimeout(90_000);
  await signUp(page, "Clara Conditions", `conditions-${run}@test.invalid`);
  const box = page.getByLabel(ACCEPT);
  await expect(box).not.toBeChecked();
  const form = page.locator("form");
  await expect(form.getByRole("link", { name: "CGV" })).toHaveAttribute("href", "/cgv");
  await expect(form.getByRole("link", { name: "contrat de traitement des données" })).toHaveAttribute("href", "/contrat-de-traitement");
  await page.getByLabel("Nom de l'agence", { exact: true }).fill(`Agence Conditions ${run}`);

  // Sans la case : le navigateur bloque l'envoi.
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page).toHaveURL(/\/agence\/nouvelle$/);
  expect(await box.evaluate((el) => (el as HTMLInputElement).validity.valueMissing)).toBe(true);

  // Contrôle du serveur : même si le navigateur n'impose pas la case, l'agence n'est pas créée.
  await box.evaluate((el) => el.removeAttribute("required"));
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Pour créer l'agence" })).toHaveText(
    "Pour créer l'agence, cochez la case d'acceptation des CGV et du contrat de traitement des données.",
  );
  await expect(page).toHaveURL(/\/agence\/nouvelle$/);

  // Avec la case : l'agence est créée et l'acceptation enregistrée (le formulaire a été vidé après le refus).
  await page.getByLabel("Nom de l'agence", { exact: true }).fill(`Agence Conditions ${run}`);
  await page.getByLabel(ACCEPT).check();
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page.getByRole("heading", { name: "Bonjour Clara" })).toBeVisible();
  await expect(page.getByText("Acceptez, au nom de l'agence")).toHaveCount(0);

  await page.goto("/app/parametres");
  const card = page.locator("#conditions");
  await expect(card.getByRole("heading", { name: "CGV et contrat de traitement des données" })).toBeVisible();
  await expect(card).toContainText(/CGV du \d{1,2}(er)? [a-zéû]+ \d{4}, contrat de traitement des données du \d{1,2}(er)? [a-zéû]+ \d{4}/);
  await expect(card).toContainText("Clara Conditions, au nom de l'agence, le");
  await expect(card.getByRole("button", { name: "Accepter au nom de l'agence" })).toHaveCount(0);

  await page.goto("/app/journal");
  await expect(page.getByRole("cell", { name: "CGV et contrat de traitement des données acceptés" })).toBeVisible();
});

async function newUser(browser: Browser, name: string, email: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signUp(page, name, email);
  return { context, page };
}

async function enterAgency(page: Page, agency: string) {
  await page.goto("/agence");
  await page.getByRole("button", { name: new RegExp(agency) }).click();
  await expect(page).toHaveURL(/\/app$/);
}

test("agence existante sans acceptation : le gérant est invité sans être bloqué, un autre membre ne peut pas accepter", async ({ browser }) => {
  test.setTimeout(120_000);
  const agency = `Agence Ancienne ${run}`;
  const gerantEmail = `ancien-gerant-${run}@test.invalid`;
  const negoEmail = `ancien-nego-${run}@test.invalid`;
  const gerant = await newUser(browser, "Gilles Ancien", gerantEmail);
  const nego = await newUser(browser, "Nadia Ancienne", negoEmail);

  // Une agence créée « avant D-077 » : directement dans les tables d'authentification, sans acceptation.
  const db = new pg.Client({ connectionString: AUTH_URL });
  await db.connect();
  let orgId: string;
  try {
    orgId = (
      await db.query(`INSERT INTO iam.organization (id, name, slug, "createdAt") VALUES (gen_random_uuid(), $1, $2, now()) RETURNING id`, [
        agency, `agence-ancienne-${run}`,
      ])
    ).rows[0].id;
    for (const [email, role] of [[gerantEmail, "gerant"], [negoEmail, "negociateur"]] as const) {
      await db.query(
        `INSERT INTO iam.member (id, "organizationId", "userId", role, "createdAt") SELECT gen_random_uuid(), $1, u.id, $2, now() FROM iam."user" u WHERE u.email = $3`,
        [orgId, role, email],
      );
    }
  } finally {
    await db.end();
  }

  // Le négociateur : aucun bandeau, et il ne peut pas accepter au nom de l'agence.
  await enterAgency(nego.page, agency);
  await expect(nego.page.getByRole("heading", { name: "Bonjour Nadia" })).toBeVisible();
  await expect(nego.page.getByText("Acceptez, au nom de l'agence")).toHaveCount(0);
  await nego.page.goto("/app/parametres");
  await expect(nego.page.locator("#conditions")).toContainText("L'agence n'a pas encore accepté les CGV et le contrat de traitement des données.");
  await expect(nego.page.locator("#conditions")).toContainText("Seul le gérant peut accepter ces textes au nom de l'agence.");
  await expect(nego.page.getByLabel(ACCEPT)).toHaveCount(0);

  // Le gérant : le logiciel reste ouvert, avec une invitation à accepter.
  const page = gerant.page;
  await enterAgency(page, agency);
  await expect(page.getByRole("heading", { name: "Bonjour Gilles" })).toBeVisible();
  await expect(page.getByText("Acceptez, au nom de l'agence, les CGV et le contrat de traitement des données.")).toBeVisible();
  await page.goto("/app/contacts");
  await expect(page.getByRole("heading", { level: 1, name: "Contacts" })).toBeVisible();
  await page.getByRole("link", { name: "Lire et accepter" }).click();
  await expect(page).toHaveURL(/\/app\/parametres#conditions$/);
  const card = page.locator("#conditions");
  await expect(card).toContainText("L'agence n'a pas encore accepté");
  const problems = await seriousViolations(page); // carte « à accepter », avec la case et le bouton
  await card.getByRole("button", { name: "Accepter au nom de l'agence" }).click();
  expect(await page.getByLabel(ACCEPT).evaluate((el) => (el as HTMLInputElement).validity.valueMissing)).toBe(true);
  await page.getByLabel(ACCEPT).check();
  await card.getByRole("button", { name: "Accepter au nom de l'agence" }).click();
  await expect(page.getByText("Acceptation enregistrée au nom de l'agence.")).toBeVisible();
  await expect(page.locator("#conditions")).toContainText("Gilles Ancien, au nom de l'agence, le");
  await page.goto("/app");
  await expect(page.getByText("Acceptez, au nom de l'agence")).toHaveCount(0);

  // Le négociateur voit désormais la version acceptée.
  await nego.page.goto("/app/parametres");
  await expect(nego.page.locator("#conditions")).toContainText("Gilles Ancien, au nom de l'agence, le");

  // Sans formule (essai terminé), l'accès est suspendu, mais le gérant retrouve l'export sur « Abonnement ».
  const db2 = new pg.Client({ connectionString: AUTH_URL });
  await db2.connect();
  try {
    await db2.query(`UPDATE iam.organization SET "createdAt" = now() - interval '20 days' WHERE id = $1`, [orgId]);
  } finally {
    await db2.end();
  }
  await page.goto("/app");
  await expect(page).toHaveURL(/\/abonnement$/);
  await expect(page.getByRole("heading", { name: "Récupérer les données de l'agence" })).toBeVisible();
  await expect(page.getByText("l'export demande la double authentification, qui n'est pas activée")).toBeVisible();
  await expect(page.getByRole("link", { name: "CGV" })).toHaveAttribute("href", "/cgv");
  problems.push(...(await seriousViolations(page))); // page « Abonnement » avec l'export
  expect(problems, problems.join("\n")).toEqual([]);
  await nego.page.goto("/abonnement");
  await expect(nego.page.getByRole("heading", { name: "Récupérer les données de l'agence" })).toHaveCount(0);

  await gerant.context.close();
  await nego.context.close();
});
