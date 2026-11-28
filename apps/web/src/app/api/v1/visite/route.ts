/**
 * Compteur de visiteurs maison (D-074) : reçoit le chemin de la page publique vue et le nom du
 * site d'origine, envoyés par le navigateur (src/app/_site/visit-beacon.tsx). Aucun cookie lu ni
 * posé. Répond toujours 204 sans contenu : un envoi ignoré (robot, page non suivie, refus de
 * suivi) ne se distingue pas d'un envoi compté, et une panne du compteur ne gêne jamais la page.
 */
import { requireEnv } from "@/lib/server/env";
import { getTenantPool } from "@/lib/server/db";
import { clientIp, isBot, optedOut, parisDay, referrerHost, trackedPath, visitorHash } from "@/lib/audience/visit";

const MAX_BODY = 1024;

function done() {
  return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const h = request.headers;
  // Envoi depuis une page du site seulement (le navigateur indique l'origine de la requête).
  const site = h.get("sec-fetch-site");
  if (site && site !== "same-origin") return done();
  const host = h.get("host");
  const origin = h.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== host) return done();
    } catch {
      return done();
    }
  }
  const userAgent = h.get("user-agent") ?? "";
  if (isBot(userAgent) || optedOut(h)) return done();
  if (Number(h.get("content-length") ?? 0) > MAX_BODY) return done();

  let body: { p?: unknown; r?: unknown };
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return done();
    body = JSON.parse(text) as { p?: unknown; r?: unknown };
  } catch {
    return done();
  }
  const path = trackedPath(body?.p);
  if (!path) return done();

  try {
    const visitor = visitorHash({ secret: requireEnv("BETTER_AUTH_SECRET"), day: parisDay(), ip: clientIp(h), userAgent });
    await getTenantPool().query("SELECT ops.record_visit($1, $2, $3)", [path, referrerHost(body.r, host), visitor]);
  } catch (error) {
    // La base revérifie tout (page d'agence inconnue, valeurs invalides) : rien à signaler au navigateur.
    console.error("Visite non comptée", (error as Error).message);
  }
  return done();
}
