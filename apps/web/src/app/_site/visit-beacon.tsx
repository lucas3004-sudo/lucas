"use client";
/**
 * Compteur de visiteurs maison (D-074), sur les pages publiques seulement. N'écrit rien dans le
 * navigateur (ni cookie, ni stockage) et n'envoie que le chemin de la page et le nom du site
 * d'origine, jamais l'adresse complète d'où vient le visiteur.
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Le site d'origine n'est envoyé qu'une fois par chargement : ensuite, on navigue dans le site.
let originSent = false;
let last: { path: string; at: number } | null = null;

function originHost(): string | null {
  try {
    const host = document.referrer ? new URL(document.referrer).hostname : "";
    return host && host !== window.location.hostname ? host : null;
  } catch {
    return null;
  }
}

export function VisitBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    const now = Date.now();
    // Double montage du mode développement : une seule page vue.
    if (last && last.path === pathname && now - last.at < 1000) return;
    last = { path: pathname, at: now };
    const r = originSent ? null : originHost();
    originSent = true;
    const body = JSON.stringify({ p: pathname, r });
    try {
      // Sans cookie (credentials: "omit") ; keepalive : l'envoi aboutit même si l'on quitte la page.
      void fetch("/api/v1/visite", { method: "POST", body, keepalive: true, credentials: "omit", headers: { "content-type": "text/plain" } }).catch(() => undefined);
    } catch {
      navigator.sendBeacon?.("/api/v1/visite", body);
    }
  }, [pathname]);
  return null;
}
