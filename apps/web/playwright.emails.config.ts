/**
 * Tests de bout en bout des e-mails (D-076) : le site tourne avec une clé Brevo factice et
 * l'adresse d'un faux serveur Brevo local (aucun e-mail réel, aucun appel à Brevo). Les autres
 * tests (playwright.config.ts) gardent l'envoi éteint, comme sans clé.
 *
 * Par défaut, le site est démarré ici sur le port 3101 (E2E_EMAIL_PORT). Avec E2E_BASE_URL, on
 * utilise un site déjà démarré avec les mêmes variables (BREVO_BASE_URL vers le faux serveur).
 */
import { defineConfig, devices } from "@playwright/test";

const mockPort = Number(process.env.MOCK_BREVO_PORT ?? 3998);
const port = Number(process.env.E2E_EMAIL_PORT ?? 3101);
const external = process.env.E2E_BASE_URL;
const baseURL = external ?? `http://localhost:${port}`;
process.env.MOCK_BREVO_URL ??= `http://127.0.0.1:${mockPort}`;

export default defineConfig({
  testDir: "e2e-emails",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: { baseURL, trace: "off", locale: "fr-FR", timezoneId: "Europe/Paris" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "node e2e-emails/mock-brevo.mjs",
      url: `http://127.0.0.1:${mockPort}/__sante`,
      reuseExistingServer: false,
      timeout: 30_000,
      env: { MOCK_BREVO_PORT: String(mockPort) },
    },
    ...(external
      ? []
      : [
          {
            command: `pnpm exec next start -p ${port}`,
            url: `${baseURL}/connexion`,
            reuseExistingServer: false,
            timeout: 120_000,
            env: {
              BREVO_API_KEY: "cle-brevo-factice-pour-les-tests",
              BREVO_BASE_URL: `http://127.0.0.1:${mockPort}/v3`,
              EMAIL_FROM: "ne-pas-repondre@test.invalid",
              EMAIL_FROM_NAME: "ImmoPilot (test)",
              BETTER_AUTH_URL: baseURL,
              AUTH_RATE_LIMIT_SIGNUP: "50",
              AUTH_RATE_LIMIT_SIGNIN: "100",
              AUTH_RATE_LIMIT_EMAIL: "50",
            },
          },
        ]),
  ],
});
