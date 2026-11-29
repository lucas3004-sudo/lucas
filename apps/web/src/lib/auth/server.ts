/**
 * Instance Better Auth du serveur (une seule par processus, y compris en rechargement à chaud).
 */
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { after } from "next/server";
import type { Pool } from "pg";
import { appUrl, requireEnv, trustedOrigins } from "../server/env";
import { authOptions, createAuthPool } from "./options";

/**
 * Envois d'e-mails après la réponse (D-076) : la demande de réinitialisation répond aussi vite
 * que le compte existe ou non (le temps de réponse ne trahit pas l'existence d'un compte), et
 * l'hébergeur attend la fin de l'envoi avant d'arrêter la fonction.
 */
function inBackground(task: Promise<unknown>) {
  try {
    after(task);
  } catch {
    void task; // Hors d'une requête (scripts) : la tâche continue seule.
  }
}

function createAuth(pool: Pool) {
  const options = authOptions(pool);
  return betterAuth({
    ...options,
    secret: requireEnv("BETTER_AUTH_SECRET"),
    baseURL: appUrl(),
    trustedOrigins: trustedOrigins(),
    advanced: { ...options.advanced, backgroundTasks: { handler: inBackground } },
    // nextCookies doit rester le dernier plugin : il pose les cookies depuis les actions serveur.
    plugins: [...options.plugins, nextCookies()],
  });
}

type Auth = ReturnType<typeof createAuth>;
const globalForAuth = globalThis as unknown as { immopilotAuth?: Auth; immopilotAuthPool?: Pool };

/** Connexion du rôle app_auth (schéma iam), partagée avec Better Auth. */
export function getAuthPool(): Pool {
  globalForAuth.immopilotAuthPool ??= createAuthPool(requireEnv("DATABASE_URL_AUTH"));
  return globalForAuth.immopilotAuthPool;
}

export function getAuth(): Auth {
  globalForAuth.immopilotAuth ??= createAuth(getAuthPool());
  return globalForAuth.immopilotAuth;
}
