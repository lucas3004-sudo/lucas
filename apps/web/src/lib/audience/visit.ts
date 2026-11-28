/**
 * Compteur de visiteurs maison, sans cookie (D-074) : rien n'est stocké dans le navigateur et
 * aucun identifiant ne dure plus d'une journée.
 *
 * - Pages comptées : accueil, connexion, inscription et pages « Estimez votre bien ». Jamais le
 *   logiciel des agences (/app) ni le tableau du fondateur.
 * - Visiteur : empreinte sha256(sel du jour + adresse IP + navigateur). Le sel dérive du secret du
 *   serveur et de la date : le lendemain, la même personne a une autre empreinte. L'adresse IP
 *   n'est jamais enregistrée.
 * - Origine : seulement le nom du site d'où vient le visiteur (« google.com »), jamais l'adresse
 *   complète de la page (qui peut contenir une recherche ou un identifiant).
 */
import { createHash, createHmac } from "node:crypto";

export const TRACKED_PAGES = ["/", "/connexion", "/inscription"] as const;
const ESTIMATION_PAGE = /^\/estimer\/[a-z0-9-]{1,80}$/;
const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;
const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/** Chemin compté, sans paramètres ni barre finale ; null pour toute autre page. */
export function trackedPath(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 200 || !raw.startsWith("/")) return null;
  let path = raw.split(/[?#]/, 1)[0]!;
  if (path.length > 1) path = path.replace(/\/+$/, "");
  if ((TRACKED_PAGES as readonly string[]).includes(path)) return path;
  return ESTIMATION_PAGE.test(path) ? path : null;
}

function bareHost(host: string): string {
  return host.trim().toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
}

/**
 * Nom du site d'origine (« google.com »), à partir d'un nom de site ou d'une adresse complète.
 * null : accès direct, navigation interne, valeur invalide, adresse IP ou nom sans domaine.
 */
export function referrerHost(raw: unknown, ownHost: string | null): string | null {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 300) return null;
  let host = raw;
  if (raw.includes("://")) {
    try {
      host = new URL(raw).hostname;
    } catch {
      return null;
    }
  }
  host = bareHost(host);
  if (host.length < 3 || host.length > 100 || !HOST.test(host) || IPV4.test(host)) return null;
  if (ownHost && host === bareHost(ownHost.split(":")[0]!)) return null;
  return host;
}

// Robots, aperçus de liens, outils de test et bibliothèques : ils ne sont pas des visiteurs.
const BOT = /bot\b|bot\/|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|headless|phantomjs|puppeteer|playwright|selenium|webdriver|lighthouse|pagespeed|gtmetrix|curl\/|wget\/|python|java\/|go-http|okhttp|axios|node-fetch|undici|httpclient|libwww|scrapy|monitor|uptime|pingdom|statuscake|validator|scanner/i;

export function isBot(userAgent: string | null | undefined): boolean {
  const ua = (userAgent ?? "").trim();
  return ua.length < 20 || BOT.test(ua);
}

/** Le visiteur demande à ne pas être compté (Global Privacy Control ou « Do Not Track ») : respecté. */
export function optedOut(headers: Headers): boolean {
  return headers.get("sec-gpc") === "1" || headers.get("dnt") === "1";
}

/** Date du jour à Paris (AAAA-MM-JJ), la même que celle retenue par la base. */
export function parisDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Sel du jour : dérivé du secret du serveur et de la date, il change chaque jour. */
export function daySalt(secret: string, day: string): string {
  return createHmac("sha256", secret).update(`visites|${day}`).digest("hex");
}

/** Empreinte du visiteur pour la journée : sha256(sel du jour + IP + navigateur). */
export function visitorHash(input: { secret: string; day: string; ip: string; userAgent: string }): string {
  return createHash("sha256")
    .update(`${daySalt(input.secret, input.day)}|${input.ip}|${input.userAgent.slice(0, 400)}`)
    .digest("hex");
}

/** Adresse IP du visiteur telle que transmise par l'hébergeur (première adresse de la chaîne). */
export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for")?.split(",")[0] ?? headers.get("x-real-ip") ?? "inconnue").trim().slice(0, 64);
}
