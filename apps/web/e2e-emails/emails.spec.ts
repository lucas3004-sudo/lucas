/**
 * E-mails de bout en bout (D-076), avec un faux serveur Brevo local (aucun e-mail réel) : le site
 * appelle la même adresse et le même format qu'en ligne ; le test lit l'e-mail reçu par le faux
 * serveur et ouvre son lien, comme le ferait l'utilisateur.
 *  1. inscription : le compte attend la confirmation de l'adresse, puis s'active par le lien ;
 *  2. une adresse déjà inscrite reçoit la même réponse (aucune fuite), son titulaire est prévenu ;
 *  3. invitation : l'e-mail part, le lien à copier reste affiché ; l'invité confirme et rejoint ;
 *  4. mot de passe oublié : même réponse pour un compte inconnu, lien à usage unique, ancien mot
 *     de passe refusé, autres sessions fermées ;
 *  5. un compte créé avant l'activation des e-mails n'est jamais bloqué.
 * Adresses en .invalid uniquement.
 */
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import pg from "pg";

test.describe.configure({ mode: "serial" });

const MOCK = process.env.MOCK_BREVO_URL ?? "http://127.0.0.1:3998";
const OWNER_URL = process.env.E2E_DATABASE_URL_OWNER ?? "postgres://app_owner:dev_owner@127.0.0.1:54320/immopilot";
const run = Date.now().toString(36);
const password = "motdepasse-de-test-1234";
const newPassword = "nouveau-mot-de-passe-5678";
const gerant = { name: "Iris Gérante", email: `mail-gerant-${run}@test.invalid` };
const nego = { name: "Noé Négociateur", email: `mail-nego-${run}@test.invalid` };
const unknown = `mail-inconnu-${run}@test.invalid`;
const agency = `Agence E-mails ${run}`;

type Mail = { to: string[]; subject: string; text: string; html: string; tags: string[]; sender: { email: string; name: string }; recipient: unknown };

async function mailsTo(request: APIRequestContext, address: string): Promise<Mail[]> {
  const response = await request.get(`${MOCK}/__emails?to=${encodeURIComponent(address)}`);
  return (await response.json()) as Mail[];
}

/** Attend l'e-mail (envoyé après la réponse du site) dont le sujet correspond, et le rend. */
async function waitForMail(request: APIRequestContext, address: string, subject: RegExp, count = 1): Promise<Mail> {
  let found: Mail[] = [];
  await expect
    .poll(async () => (found = (await mailsTo(request, address)).filter((m) => subject.test(m.subject))).length, { timeout: 15_000 })
    .toBeGreaterThanOrEqual(count);
  return found[found.length - 1]!;
}

function linkIn(mail: Mail, pattern: RegExp): string {
  const match = mail.text.match(pattern);
  expect(match, `lien ${pattern} dans « ${mail.subject} »`).not.toBeNull();
  return match![0];
}

async function signUp(page: Page, user: { name: string; email: string }) {
  await page.getByLabel("Nom et prénom").fill(user.name);
  await page.getByLabel("Adresse e-mail professionnelle").fill(user.email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Créer mon compte" }).click();
}

async function signIn(page: Page, email: string, pass = password) {
  await page.goto("/connexion");
  await page.getByLabel("Adresse e-mail").fill(email);
  await page.getByLabel("Mot de passe").fill(pass);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test("1. inscription : le compte attend la confirmation de l'adresse, puis s'active par le lien reçu", async ({ page, request }) => {
  await page.goto("/inscription");
  await signUp(page, gerant);
  await expect(page.getByText(`Un e-mail vient d'être envoyé à ${gerant.email}`)).toBeVisible();

  // Pas de session tant que l'adresse n'est pas confirmée, et la connexion est refusée.
  await page.goto("/app");
  await expect(page).toHaveURL(/\/connexion/);
  await signIn(page, gerant.email);
  await expect(page.getByText("Confirmez d'abord votre adresse e-mail")).toBeVisible();
  await expect(page.getByRole("button", { name: "Recevoir un nouveau lien de confirmation" })).toBeVisible();

  const mail = await waitForMail(request, gerant.email, /^Confirmez votre adresse e-mail$/);
  expect(mail.sender).toEqual({ email: "ne-pas-repondre@test.invalid", name: "ImmoPilot (test)" });
  expect(mail.tags).toEqual(["verification"]);
  expect(mail.recipient).toEqual([{ email: gerant.email }]); // ni nom, ni autre donnée
  expect(mail.text).not.toContain("Iris");
  expect(mail.html).toContain("Confirmer mon adresse");
  const link = linkIn(mail, /https?:\/\/[^\s]+\/api\/auth\/verify-email\?token=[^\s]+/);

  await page.goto(link);
  await expect(page.getByRole("heading", { name: "Créer l'espace de votre agence" })).toBeVisible();
  await page.getByLabel("Nom de l'agence", { exact: true }).fill(agency);
  await page.getByLabel(/J'accepte, au nom de l'agence/).check();
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page.getByRole("heading", { name: "Bonjour Iris" })).toBeVisible();

  // Le lien a servi : rouvert ailleurs, il ne connecte plus personne.
  await page.context().clearCookies();
  await page.goto(link);
  await expect(page.getByText("Votre adresse e-mail est confirmée. Connectez-vous pour continuer.")).toBeVisible();
});

test("1 bis. impossible de s'exempter de la confirmation en l'écrivant soi-même dans la demande d'inscription", async ({ request, baseURL }) => {
  const email = `mail-tricheur-${run}@test.invalid`;
  const headers = { origin: baseURL! };
  const signUp = await request.post("/api/auth/sign-up/email", {
    data: { name: "Tricheur", email, password, emailVerificationRequired: false, emailVerified: true },
    headers,
  });
  // Better Auth refuse le champ réservé, ou l'ignore : dans les deux cas, pas de session.
  if (signUp.ok()) expect((await signUp.json()).token).toBeNull();
  const signIn = await request.post("/api/auth/sign-in/email", { data: { email, password }, headers });
  expect(signIn.status()).not.toBe(200);
  if (signUp.ok()) expect((await signIn.json()).code).toBe("EMAIL_NOT_VERIFIED");
});

test("2. une adresse déjà inscrite reçoit la même réponse, et son titulaire est prévenu par e-mail", async ({ page, request }) => {
  await page.goto("/inscription");
  await signUp(page, { name: "Quelqu'un d'autre", email: gerant.email });
  await expect(page.getByText(`Un e-mail vient d'être envoyé à ${gerant.email}`)).toBeVisible();
  const mail = await waitForMail(request, gerant.email, /^Vous avez déjà un compte ImmoPilot$/);
  expect(mail.text).toContain("/mot-de-passe-oublie");
  // Le mot de passe du compte n'a pas changé.
  await signIn(page, gerant.email);
  await expect(page.getByRole("heading", { name: "Bonjour Iris" })).toBeVisible();
});

test("3. invitation : l'e-mail part, le lien reste affiché ; l'invité confirme son adresse et rejoint l'agence", async ({ page, request, browser }) => {
  test.setTimeout(90_000);
  await signIn(page, gerant.email);
  await expect(page.getByRole("heading", { name: "Bonjour Iris" })).toBeVisible();
  await page.goto("/app/equipe");
  await expect(page.getByText("L'invitation part par e-mail")).toBeVisible();
  await page.getByLabel("Adresse e-mail").fill(nego.email);
  await page.getByLabel("Rôle").selectOption("negociateur");
  await page.getByRole("button", { name: "Créer l'invitation" }).click();
  await expect(page.getByText(`Invitation envoyée par e-mail à ${nego.email}. Vous pouvez aussi lui transmettre ce lien :`)).toBeVisible();
  const copied = await page.getByLabel("Lien d'invitation", { exact: true }).inputValue();
  expect(copied).toMatch(/\/invitation\/[0-9a-f-]{36}$/);

  const invitation = await waitForMail(request, nego.email, new RegExp(`^Invitation à rejoindre ${agency} sur ImmoPilot$`));
  expect(invitation.text).toContain(copied);
  expect(invitation.text).toContain("Iris Gérante vous invite à rejoindre l'agence");
  expect(invitation.text).toContain("Négociateur");
  expect(invitation.text).not.toContain(gerant.email); // pas l'adresse de l'auteur

  // Panne de l'envoi : l'invitation existe quand même et le lien est donné.
  await page.getByLabel("Adresse e-mail").fill(`echec-envoi-${run}@test.invalid`);
  await page.getByRole("button", { name: "Créer l'invitation" }).click();
  await expect(page.getByText("mais l'e-mail n'a pas pu partir. Transmettez-lui ce lien :")).toBeVisible();
  await expect(page.getByLabel("Lien d'invitation", { exact: true })).toBeVisible();

  // L'invité ouvre le lien reçu, crée son compte, confirme son adresse et arrive sur l'invitation.
  const guest = await browser.newContext();
  const guestPage = await guest.newPage();
  await guestPage.goto(linkIn(invitation, /https?:\/\/[^\s]+\/invitation\/[0-9a-f-]{36}/));
  await guestPage.getByRole("link", { name: "Créer un compte" }).click();
  await signUp(guestPage, nego);
  await expect(guestPage.getByText(`Un e-mail vient d'être envoyé à ${nego.email}`)).toBeVisible();
  const verify = await waitForMail(request, nego.email, /^Confirmez votre adresse e-mail$/);
  await guestPage.goto(linkIn(verify, /https?:\/\/[^\s]+\/api\/auth\/verify-email\?token=[^\s]+/));
  await expect(guestPage.getByRole("heading", { name: `Rejoindre ${agency}` })).toBeVisible();
  await guestPage.getByRole("button", { name: "Accepter l'invitation" }).click();
  await expect(guestPage.getByRole("heading", { name: "Bonjour Noé" })).toBeVisible();
  await guest.close();
});

test("4. mot de passe oublié : même réponse pour un compte inconnu, lien à usage unique, ancien mot de passe refusé", async ({ page, request, browser, baseURL }) => {
  test.setTimeout(90_000);
  // Une autre session du gérant est ouverte ailleurs : elle sera fermée par le changement.
  const elsewhere = await browser.newContext();
  const elsewherePage = await elsewhere.newPage();
  await signIn(elsewherePage, gerant.email);
  await expect(elsewherePage.getByRole("heading", { name: "Bonjour Iris" })).toBeVisible();

  // Réponse de l'API identique, que le compte existe ou non.
  const ask = (email: string) => request.post("/api/auth/request-password-reset", { data: { email }, headers: { origin: baseURL! } });
  const [known, missing] = [await ask(nego.email), await ask(unknown)];
  expect(known.status()).toBe(200);
  expect(missing.status()).toBe(known.status());
  expect(await missing.json()).toEqual(await known.json());

  // Même écran dans le navigateur.
  await page.goto("/connexion");
  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(page).toHaveURL(/\/mot-de-passe-oublie$/);
  await page.getByLabel("Adresse e-mail").fill(unknown);
  await page.getByRole("button", { name: "Recevoir le lien" }).click();
  const screen = (email: string) => `Si un compte existe avec l'adresse ${email}, un e-mail vient de lui être envoyé avec un lien pour choisir un nouveau mot de passe.`;
  await expect(page.getByText(screen(unknown))).toBeVisible();
  await page.getByRole("button", { name: "Saisir une autre adresse" }).click();
  await page.getByLabel("Adresse e-mail").fill(gerant.email);
  await page.getByRole("button", { name: "Recevoir le lien" }).click();
  await expect(page.getByText(screen(gerant.email))).toBeVisible();

  const mail = await waitForMail(request, gerant.email, /^Réinitialisation de votre mot de passe ImmoPilot$/);
  expect(mail.text).toContain("Ce lien est valable 30 minutes et ne sert qu'une fois.");
  const link = linkIn(mail, /https?:\/\/[^\s]+\/api\/auth\/reset-password\/[^\s?]+\?callbackURL=[^\s]+/);
  // Le compte inconnu n'a rien reçu, l'autre compte a reçu sa demande (faite par l'API).
  expect(await mailsTo(request, unknown)).toHaveLength(0);
  await waitForMail(request, nego.email, /^Réinitialisation de votre mot de passe ImmoPilot$/);

  await page.goto(link);
  await expect(page).toHaveURL(/\/nouveau-mot-de-passe\?token=/);
  const newField = page.getByLabel("Nouveau mot de passe", { exact: true });
  const confirmField = page.getByLabel("Confirmer le nouveau mot de passe");
  await newField.fill("trop-court");
  await confirmField.fill("trop-court");
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByText("Le mot de passe doit contenir au moins 12 caractères.")).toBeVisible();
  await newField.fill(newPassword);
  await confirmField.fill(`${newPassword}x`);
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByText("Les deux mots de passe ne sont pas identiques.")).toBeVisible();
  await confirmField.fill(newPassword);
  await page.getByRole("button", { name: "Enregistrer le mot de passe" }).click();
  await expect(page.getByText("Votre mot de passe a été modifié.")).toBeVisible();
  await waitForMail(request, gerant.email, /^Votre mot de passe ImmoPilot a été modifié$/);

  // Le lien ne sert qu'une fois.
  await page.goto(link);
  await expect(page.getByText("Ce lien n'est plus valable : il a déjà servi, ou il a expiré")).toBeVisible();

  // L'autre session est fermée.
  await elsewherePage.goto("/app");
  await expect(elsewherePage).toHaveURL(/\/connexion/);
  await elsewhere.close();

  // L'ancien mot de passe ne marche plus, le nouveau oui.
  await signIn(page, gerant.email, password);
  await expect(page.getByText("Adresse e-mail ou mot de passe incorrect.")).toBeVisible();
  await signIn(page, gerant.email, newPassword);
  await expect(page.getByRole("heading", { name: "Bonjour Iris" })).toBeVisible();
});

test("5. un compte créé avant l'activation des e-mails n'est jamais bloqué, même sans adresse confirmée", async ({ page }) => {
  const old = { name: "Ancien Compte", email: `mail-ancien-${run}@test.invalid` };
  await page.goto("/inscription");
  await signUp(page, old);
  await expect(page.getByText(`Un e-mail vient d'être envoyé à ${old.email}`)).toBeVisible();
  // Comme un compte d'avant la migration 0032 : aucune obligation, adresse jamais confirmée.
  const db = new pg.Client({ connectionString: OWNER_URL });
  await db.connect();
  const { rows } = await db.query(
    `UPDATE iam."user" SET "emailVerificationRequired" = false WHERE email = $1 RETURNING "emailVerified"`,
    [old.email],
  );
  await db.end();
  expect(rows).toEqual([{ emailVerified: false }]);
  await signIn(page, old.email);
  await expect(page.getByRole("heading", { name: "Créer l'espace de votre agence" })).toBeVisible();

  // Il peut confirmer son adresse quand il veut, depuis « Sécurité du compte ».
  await page.getByLabel("Nom de l'agence", { exact: true }).fill(`Agence Ancienne ${run}`);
  await page.getByLabel(/J'accepte, au nom de l'agence/).check();
  await page.getByRole("button", { name: "Créer l'agence" }).click();
  await expect(page.getByRole("heading", { name: "Bonjour Ancien" })).toBeVisible();
  await page.goto("/app/securite");
  await expect(page.getByText("À confirmer", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Envoyer un lien de confirmation" }).click();
  await expect(page.getByText(`Un lien de confirmation vient d'être envoyé à ${old.email}`)).toBeVisible();
  const mail = await waitForMail(page.request, old.email, /^Confirmez votre adresse e-mail$/, 2);
  await page.goto(linkIn(mail, /https?:\/\/[^\s]+\/api\/auth\/verify-email\?token=[^\s]+/));
  await expect(page).toHaveURL(/\/app\/securite$/);
  await expect(page.getByText("Confirmée", { exact: true })).toBeVisible();
});

test("6. accessibilité WCAG 2.1 AA des écrans d'e-mail allumés (clair et sombre)", async ({ page }) => {
  test.setTimeout(90_000);
  const problems: string[] = [];
  const audit = async (label: string) => {
    // Comme e2e/accessibilite.spec.ts : attendre la fin du fondu d'arrivée avant d'analyser.
    await page.waitForLoadState("networkidle");
    await page.evaluate(() =>
      Promise.all(document.getAnimations().filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime ?? Infinity)).map((a) => a.finished.catch(() => null))),
    );
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    for (const v of results.violations) {
      if (v.impact === "serious" || v.impact === "critical") {
        problems.push(`${label} : ${v.id} (${v.impact}) — ${v.help} — ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
      }
    }
  };
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/mot-de-passe-oublie");
    await audit(`${scheme} /mot-de-passe-oublie`);
    await page.getByLabel("Adresse e-mail").fill(`a11y-${scheme}-${run}@test.invalid`);
    await page.getByRole("button", { name: "Recevoir le lien" }).click();
    await expect(page.getByText(/^Si un compte existe avec l'adresse/)).toBeVisible();
    await audit(`${scheme} /mot-de-passe-oublie (réponse)`);
    await page.goto("/nouveau-mot-de-passe?token=abcdefghijklmnopqrstuvwx");
    await audit(`${scheme} /nouveau-mot-de-passe`);
    await page.goto("/nouveau-mot-de-passe?error=INVALID_TOKEN");
    await audit(`${scheme} /nouveau-mot-de-passe (lien expiré)`);
    await page.goto("/adresse-confirmee?error=TOKEN_EXPIRED");
    await audit(`${scheme} /adresse-confirmee (lien expiré)`);
    await page.goto("/inscription");
    await signUp(page, { name: "Accès Facile", email: `a11y-inscription-${scheme}-${run}@test.invalid` });
    await expect(page.getByText(/^Un e-mail vient d'être envoyé/)).toBeVisible();
    await audit(`${scheme} /inscription (e-mail envoyé)`);
  }
  expect(problems, problems.join("\n")).toEqual([]);
});
