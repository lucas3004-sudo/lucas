import { describe, expect, it } from "vitest";
import { clientIp, daySalt, isBot, optedOut, parisDay, referrerHost, trackedPath, visitorHash } from "./visit";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

describe("pages comptées", () => {
  it("garde l'accueil, la connexion, l'inscription et les pages d'estimation, sans paramètres ni barre finale", () => {
    expect(trackedPath("/")).toBe("/");
    expect(trackedPath("/connexion")).toBe("/connexion");
    expect(trackedPath("/inscription/")).toBe("/inscription");
    expect(trackedPath("/connexion?redirect=/app")).toBe("/connexion");
    expect(trackedPath("/#tarifs")).toBe("/");
    expect(trackedPath("/estimer/agence-du-port-a1b2c3")).toBe("/estimer/agence-du-port-a1b2c3");
  });

  it("refuse le logiciel des agences, le tableau du fondateur et tout chemin inconnu ou mal formé", () => {
    for (const path of ["/app", "/app/contacts", "/fondateur", "/connexion/verification", "/invitation/123", "/agence", "/estimer/", "/estimer/Agence", "/estimer/a/b", "//exemple.fr", "https://exemple.fr/", "connexion", "", "/" + "a".repeat(250)]) {
      expect(trackedPath(path)).toBeNull();
    }
    for (const value of [null, undefined, 12, { p: "/" }, ["/"]]) expect(trackedPath(value)).toBeNull();
  });
});

describe("site d'origine", () => {
  it("ne garde que le nom du site, sans « www », jamais l'adresse complète", () => {
    expect(referrerHost("https://www.google.com/search?q=agence+amiens", "immopilot.fr")).toBe("google.com");
    expect(referrerHost("www.linkedin.com", "immopilot.fr")).toBe("linkedin.com");
    expect(referrerHost("LinkedIn.com", "immopilot.fr")).toBe("linkedin.com");
    expect(referrerHost("android-app://com.google.android.gm/", "immopilot.fr")).toBe("com.google.android.gm");
  });

  it("navigation interne, accès direct, adresse IP ou valeur invalide : pas d'origine", () => {
    expect(referrerHost("https://www.immopilot.fr/connexion", "immopilot.fr")).toBeNull();
    expect(referrerHost("localhost", "localhost:3000")).toBeNull();
    expect(referrerHost("http://localhost:3000/", "localhost:3000")).toBeNull();
    expect(referrerHost("192.168.1.20", "immopilot.fr")).toBeNull();
    expect(referrerHost("", "immopilot.fr")).toBeNull();
    expect(referrerHost("pas une adresse", "immopilot.fr")).toBeNull();
    expect(referrerHost("a".repeat(120) + ".fr", "immopilot.fr")).toBeNull();
    expect(referrerHost(null, "immopilot.fr")).toBeNull();
    expect(referrerHost(42, "immopilot.fr")).toBeNull();
  });
});

describe("robots", () => {
  it("reconnaît les robots, les aperçus de liens et les outils automatiques", () => {
    for (const ua of [
      "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
      "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
      "LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)",
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
      "Mozilla/5.0 (Linux; Android 11) Chrome-Lighthouse",
      "curl/8.5.0",
      "python-requests/2.32.3",
      "",
      null,
    ]) {
      expect(isBot(ua)).toBe(true);
    }
  });

  it("compte les navigateurs ordinaires", () => {
    expect(isBot(CHROME)).toBe(false);
    expect(isBot(IPHONE)).toBe(false);
  });
});

describe("empreinte du visiteur", () => {
  const base = { secret: "secret-de-test", day: "2026-11-28", ip: "203.0.113.7", userAgent: CHROME };

  it("64 caractères hexadécimaux, stable dans la journée, sans l'adresse IP en clair", () => {
    const h = visitorHash(base);
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(visitorHash({ ...base })).toBe(h);
    expect(h).not.toContain("203");
  });

  it("change chaque jour : impossible de suivre quelqu'un d'un jour à l'autre", () => {
    expect(visitorHash({ ...base, day: "2026-11-29" })).not.toBe(visitorHash(base));
    expect(daySalt(base.secret, "2026-11-28")).not.toBe(daySalt(base.secret, "2026-11-29"));
  });

  it("dépend de l'adresse IP, du navigateur et du secret du serveur", () => {
    const h = visitorHash(base);
    expect(visitorHash({ ...base, ip: "203.0.113.8" })).not.toBe(h);
    expect(visitorHash({ ...base, userAgent: IPHONE })).not.toBe(h);
    expect(visitorHash({ ...base, secret: "autre-secret" })).not.toBe(h);
  });

  it("jour de Paris, même à minuit UTC", () => {
    expect(parisDay(new Date("2026-11-28T23:30:00Z"))).toBe("2026-11-29");
    expect(parisDay(new Date("2026-07-14T21:59:00Z"))).toBe("2026-07-14");
    expect(parisDay(new Date("2026-07-14T22:00:00Z"))).toBe("2026-07-15");
  });
});

describe("en-têtes de la requête", () => {
  it("première adresse de la chaîne transmise par l'hébergeur", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
    expect(clientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(clientIp(new Headers())).toBe("inconnue");
  });

  it("respecte Global Privacy Control et « Do Not Track »", () => {
    expect(optedOut(new Headers({ "sec-gpc": "1" }))).toBe(true);
    expect(optedOut(new Headers({ dnt: "1" }))).toBe(true);
    expect(optedOut(new Headers({ dnt: "0" }))).toBe(false);
    expect(optedOut(new Headers())).toBe(false);
  });
});
