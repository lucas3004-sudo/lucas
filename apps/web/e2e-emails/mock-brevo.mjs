/**
 * Faux serveur de l'API transactionnelle de Brevo, pour les tests de bout en bout des e-mails (D-076).
 * Il répond comme POST /v3/smtp/email (201 et messageId ; 401 sans la bonne clé ; 400 s'il manque
 * un champ obligatoire) et garde les e-mails reçus : GET /__emails?to=<adresse> les rend, pour que
 * le test ouvre le lien reçu comme le ferait un utilisateur. Une adresse contenant « echec-envoi »
 * reçoit une erreur 500 (panne simulée).
 * Jamais utilisé en ligne : seul le fichier playwright.emails.config.ts le démarre.
 */
/* global process, console, URL */
import { createServer } from "node:http";

const PORT = Number(process.env.MOCK_BREVO_PORT ?? 3998);
const KEY = process.env.MOCK_BREVO_KEY ?? "cle-brevo-factice-pour-les-tests";
const received = [];

const json = (res, status, body) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  if (req.method === "GET" && url.pathname === "/__sante") return res.writeHead(200).end("ok");
  if (req.method === "GET" && url.pathname === "/__emails") {
    const to = url.searchParams.get("to")?.toLowerCase();
    return json(res, 200, to ? received.filter((m) => m.to.includes(to)) : received);
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.method !== "POST" || url.pathname !== "/v3/smtp/email") return json(res, 404, { code: "not_found", message: "inconnu" });
    if (req.headers["api-key"] !== KEY) return json(res, 401, { code: "unauthorized", message: "Key not found" });
    let payload;
    try {
      payload = JSON.parse(body || "{}");
    } catch {
      return json(res, 400, { code: "bad_request", message: "JSON invalide" });
    }
    const to = Array.isArray(payload.to) ? payload.to.map((t) => String(t?.email ?? "").toLowerCase()) : [];
    if (!payload.sender?.email || to.length === 0 || !payload.subject || !payload.htmlContent) {
      return json(res, 400, { code: "missing_parameter", message: "sender, to, subject et htmlContent sont obligatoires" });
    }
    if (to.some((t) => t.includes("echec-envoi"))) return json(res, 500, { code: "internal_error", message: "panne simulée" });
    const messageId = `<test-${received.length + 1}@faux-brevo.local>`;
    received.push({
      messageId, at: new Date().toISOString(), to, sender: payload.sender, subject: payload.subject,
      text: payload.textContent ?? "", html: payload.htmlContent, tags: payload.tags ?? [], recipient: payload.to,
    });
    json(res, 201, { messageId });
  });
}).listen(PORT, "127.0.0.1", () => console.log(`Faux serveur Brevo sur 127.0.0.1:${PORT}`));
