/**
 * Acceptation des CGV et du contrat de traitement des données par l'agence (D-077, migration 0031).
 * Lecture et écriture sous l'identité de l'utilisateur : la base n'accepte l'écriture que du gérant,
 * en son propre nom, à l'heure de l'écriture, et ne permet ni modification ni suppression.
 */
import { withTenant } from "@immopilot/db";
import { agencyTermsState, currentAgencyTermsVersions, type AgencyTermsState, type LegalAcceptance } from "@immopilot/domain";
import { cache } from "react";
import { getTenantPool } from "../server/db";

interface Ctx {
  org: { id: string };
  user: { id: string; name: string; email: string };
}

/** Dernière acceptation de l'agence (null : jamais acceptée, cas des agences créées avant D-077). */
export const latestAcceptance = cache(async (ctx: Ctx): Promise<LegalAcceptance | null> =>
  withTenant(getTenantPool(), { orgId: ctx.org.id, userId: ctx.user.id }, async (_db, c) => {
    const r = (
      await c.query(
        `SELECT cgv_version, dpa_version, accepted_at, accepted_by_name FROM app.legal_acceptances
         WHERE org_id = $1 ORDER BY accepted_at DESC, id LIMIT 1`,
        [ctx.org.id],
      )
    ).rows[0];
    return r ? { cgvVersion: r.cgv_version, dpaVersion: r.dpa_version, acceptedAt: r.accepted_at, acceptedByName: r.accepted_by_name } : null;
  }));

export async function agencyTerms(ctx: Ctx): Promise<AgencyTermsState> {
  return agencyTermsState(await latestAcceptance(ctx));
}

/** Enregistre l'acceptation des versions en vigueur, au nom de l'agence, par l'utilisateur (gérant). */
export async function recordAcceptance(ctx: Ctx): Promise<{ cgv: string; dpa: string }> {
  const versions = currentAgencyTermsVersions();
  await withTenant(getTenantPool(), { orgId: ctx.org.id, userId: ctx.user.id }, (_db, c) =>
    c.query(
      `INSERT INTO app.legal_acceptances (org_id, cgv_version, dpa_version, accepted_by, accepted_by_name, accepted_by_email)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [ctx.org.id, versions.cgv, versions.dpa, ctx.user.id, ctx.user.name.slice(0, 200), ctx.user.email.slice(0, 320)],
    ));
  return versions;
}
