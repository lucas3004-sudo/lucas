/**
 * Gabarits des e-mails (D-076) : en français, sobres, au style du site (D-075 : papier ivoire,
 * encre, une seule couleur d'accent brique, filets fins, titres à empattements), avec une version
 * texte. Aucune donnée personnelle superflue : pas de nom du destinataire, pas d'adresse IP.
 * Les noms saisis par les utilisateurs (agence, auteur d'une invitation) sont échappés.
 */
import type { EmailKind } from "./types";

export const RESET_LINK_MINUTES = 30;
export const VERIFY_LINK_HOURS = 24;
export const INVITATION_DAYS = 7;

const C = { canvas: "#f6f4ef", surface: "#fdfcf9", line: "#e2ded5", ink: "#1c1a17", muted: "#57524a", brand: "#8e3420", brandText: "#8a321e" };
const SERIF = "Georgia,'Source Serif 4','Times New Roman',serif";
const SANS = "Inter,'Segoe UI',Helvetica,Arial,sans-serif";

/** Morceau de paragraphe : texte, texte en gras, ou lien. */
type Piece = string | { b: string } | { a: string; label: string };
type Paragraph = string | Piece[];

export interface RenderedEmail {
  kind: EmailKind;
  subject: string;
  text: string;
  html: string;
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** Texte saisi par un utilisateur, ramené à une ligne courte (sujet, nom d'agence…). */
export function oneLine(value: string, max = 80): string {
  // eslint-disable-next-line no-control-regex
  const clean = value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

const pieces = (p: Paragraph): Piece[] => (typeof p === "string" ? [p] : p);
const pieceText = (x: Piece) => (typeof x === "string" ? x : "b" in x ? x.b : `${x.label} (${x.a})`);
const pieceHtml = (x: Piece) =>
  typeof x === "string"
    ? escapeHtml(x)
    : "b" in x
      ? `<strong style="font-weight:600;color:${C.ink};">${escapeHtml(x.b)}</strong>`
      : `<a href="${escapeHtml(x.a)}" style="color:${C.brandText};">${escapeHtml(x.label)}</a>`;

function render(input: {
  kind: EmailKind;
  subject: string;
  preheader: string;
  title: string;
  body: Paragraph[];
  button: { label: string; url: string };
  after: Paragraph[];
}): RenderedEmail {
  const footer = "E-mail automatique envoyé par ImmoPilot, logiciel de gestion des agences immobilières, à la suite d'une action sur le site.";
  const text = [
    input.title,
    ...input.body.map((p) => pieces(p).map(pieceText).join("")),
    `${input.button.label} :\n${input.button.url}`,
    ...input.after.map((p) => pieces(p).map(pieceText).join("")),
    `--\n${footer}`,
  ].join("\n\n");

  const para = (p: Paragraph, muted = false) =>
    `<p style="margin:0 0 14px;font-family:${SANS};font-size:${muted ? 14 : 15}px;line-height:1.6;color:${muted ? C.muted : C.ink};">${pieces(p).map(pieceHtml).join("")}</p>`;
  const url = escapeHtml(input.button.url);
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(input.subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.canvas};">
<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(input.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.canvas};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.surface};border:1px solid ${C.line};border-radius:8px;">
<tr><td style="padding:20px 32px;border-bottom:1px solid ${C.line};font-family:${SERIF};font-size:18px;font-weight:600;color:${C.ink};">ImmoPilot</td></tr>
<tr><td style="padding:28px 32px 12px;">
<h1 style="margin:0 0 18px;font-family:${SERIF};font-size:22px;line-height:1.25;font-weight:600;color:${C.ink};">${escapeHtml(input.title)}</h1>
${input.body.map((p) => para(p)).join("\n")}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:10px 0 22px;"><tr><td style="border-radius:6px;background:${C.brand};">
<a href="${url}" style="display:inline-block;padding:11px 20px;font-family:${SANS};font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:6px;">${escapeHtml(input.button.label)}</a>
</td></tr></table>
${input.after.map((p) => para(p, true)).join("\n")}
<p style="margin:0 0 14px;font-family:${SANS};font-size:13px;line-height:1.5;color:${C.muted};">Si le bouton ne fonctionne pas, copiez cette adresse dans votre navigateur :<br><a href="${url}" style="color:${C.brandText};word-break:break-all;">${url}</a></p>
</td></tr>
<tr><td style="padding:16px 32px 22px;border-top:1px solid ${C.line};font-family:${SANS};font-size:12px;line-height:1.5;color:${C.muted};">${escapeHtml(footer)}</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  return { kind: input.kind, subject: input.subject, text, html };
}

export function resetPasswordEmail({ url }: { url: string }): RenderedEmail {
  return render({
    kind: "reinitialisation",
    subject: "Réinitialisation de votre mot de passe ImmoPilot",
    preheader: `Lien valable ${RESET_LINK_MINUTES} minutes, utilisable une seule fois.`,
    title: "Choisir un nouveau mot de passe",
    body: ["Bonjour,", "Une réinitialisation du mot de passe a été demandée pour le compte ImmoPilot associé à cette adresse e-mail."],
    button: { label: "Choisir un nouveau mot de passe", url },
    after: [
      `Ce lien est valable ${RESET_LINK_MINUTES} minutes et ne sert qu'une fois.`,
      "Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe ne change pas.",
    ],
  });
}

export function verifyAddressEmail({ url }: { url: string }): RenderedEmail {
  return render({
    kind: "verification",
    subject: "Confirmez votre adresse e-mail",
    preheader: "Dernière étape pour activer votre compte ImmoPilot.",
    title: "Confirmer votre adresse e-mail",
    body: ["Bonjour,", "Pour activer votre compte ImmoPilot, confirmez que cette adresse e-mail est bien la vôtre."],
    button: { label: "Confirmer mon adresse", url },
    after: [
      `Ce lien est valable ${VERIFY_LINK_HOURS} heures.`,
      "Si vous n'avez pas créé de compte sur ImmoPilot, ignorez cet e-mail : aucun compte ne sera activé.",
    ],
  });
}

export function existingAccountEmail({ signInUrl, resetUrl }: { signInUrl: string; resetUrl: string }): RenderedEmail {
  return render({
    kind: "compte-existant",
    subject: "Vous avez déjà un compte ImmoPilot",
    preheader: "Une inscription a été tentée avec votre adresse e-mail.",
    title: "Vous avez déjà un compte",
    body: ["Bonjour,", "Une inscription vient d'être tentée avec cette adresse e-mail, qui a déjà un compte ImmoPilot. Aucun nouveau compte n'a été créé."],
    button: { label: "Se connecter", url: signInUrl },
    after: [
      ["Mot de passe oublié ? ", { a: resetUrl, label: "Demander un lien de réinitialisation" }, "."],
      "Si vous n'êtes pas à l'origine de cette tentative, ignorez cet e-mail.",
    ],
  });
}

export function passwordChangedEmail({ signInUrl, resetUrl }: { signInUrl: string; resetUrl: string }): RenderedEmail {
  return render({
    kind: "mot-de-passe-modifie",
    subject: "Votre mot de passe ImmoPilot a été modifié",
    preheader: "Les autres appareils connectés à votre compte ont été déconnectés.",
    title: "Mot de passe modifié",
    body: [
      "Bonjour,",
      "Le mot de passe de votre compte ImmoPilot vient d'être modifié. Par sécurité, les autres appareils connectés à ce compte ont été déconnectés.",
    ],
    button: { label: "Se connecter", url: signInUrl },
    after: [
      [
        "Si vous n'êtes pas à l'origine de ce changement, ",
        { a: resetUrl, label: "demandez tout de suite un nouveau lien" },
        ", puis activez la double authentification dans « Sécurité du compte ».",
      ],
    ],
  });
}

export function invitationEmail(input: { url: string; agencyName: string; inviterName: string; roleLabel: string }): RenderedEmail {
  const agency = oneLine(input.agencyName);
  const inviter = oneLine(input.inviterName);
  return render({
    kind: "invitation",
    subject: `Invitation à rejoindre ${agency} sur ImmoPilot`,
    preheader: `${inviter} vous invite à rejoindre l'agence sur ImmoPilot.`,
    title: "Invitation à rejoindre une agence",
    body: [
      "Bonjour,",
      [{ b: inviter }, " vous invite à rejoindre l'agence ", { b: agency }, " sur ImmoPilot, avec le rôle ", { b: oneLine(input.roleLabel, 40) }, "."],
      "ImmoPilot est le logiciel de gestion de l'agence : biens, contacts, rendez-vous et suivi des ventes.",
    ],
    button: { label: "Voir l'invitation", url: input.url },
    after: [
      `Créez votre compte avec cette adresse e-mail, ou connectez-vous si vous en avez déjà un. L'invitation est valable ${INVITATION_DAYS} jours.`,
      "Si vous ne connaissez pas cette agence, ignorez cet e-mail.",
    ],
  });
}
