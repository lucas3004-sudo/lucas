/**
 * Accès au tableau du fondateur et lecture de ses chiffres (D-074).
 * - Toute personne qui n'est pas administrateur reçoit une page introuvable : la page ne révèle
 *   pas son existence.
 * - Un administrateur sans double authentification est invité à l'activer.
 * - La base refuse elle aussi les chiffres à un compte sans double authentification.
 */
import { cache } from "react";
import { getSession } from "../agency/context";
import { getTenantPool } from "../server/db";
import { isPlatformAdmin } from "./access";
import type { RawPlatformStats, StatsPeriod } from "./summary";

export type FounderAccess =
  | { state: "cache" }
  | { state: "double_authentification"; name: string }
  | { state: "ok"; userId: string; name: string };

export const founderAccess = cache(async (): Promise<FounderAccess> => {
  const session = await getSession();
  if (!session || !isPlatformAdmin(session.user.email)) return { state: "cache" };
  const twoFactorOn = Boolean((session.user as { twoFactorEnabled?: boolean | null }).twoFactorEnabled);
  if (!twoFactorOn) return { state: "double_authentification", name: session.user.name };
  return { state: "ok", userId: session.user.id, name: session.user.name };
});

/** Agrégats de la plateforme, demandés au nom de l'administrateur (contexte de transaction). */
export async function loadPlatformStats(userId: string, days: StatsPeriod): Promise<RawPlatformStats> {
  const client = await getTenantPool().connect();
  try {
    await client.query("BEGIN READ ONLY");
    // true : valable pour cette transaction seulement (jamais pour la connexion, D-016).
    await client.query("SELECT set_config('app.user_id', $1, true)", [userId]);
    const { rows } = await client.query<{ stats: RawPlatformStats }>("SELECT ops.platform_stats($1) AS stats", [days]);
    await client.query("COMMIT");
    return rows[0]!.stats;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
