"use server";
/**
 * Acceptation, par le gérant et au nom de l'agence, des CGV et du contrat de traitement des données
 * (D-077), pour une agence qui ne les a pas encore acceptés (créée avant D-077) ou qui doit
 * accepter une nouvelle version. À la création d'une agence, l'acceptation est enregistrée par
 * createAgencyAction.
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAgency } from "../agency/context";
import { audit } from "../audit";
import { recordAcceptance } from "./acceptance";

export async function acceptTermsAction(form: FormData): Promise<void> {
  const ctx = await requireAgency();
  if (ctx.role !== "gerant") redirect("/app/parametres?conditions=gerant#conditions");
  if (form.get("acceptTerms") !== "on") redirect("/app/parametres?conditions=case#conditions");
  const done = await recordAcceptance(ctx).then(
    (versions) => versions,
    (error: { code?: string }) => {
      if (error.code === "42501") return null;
      throw error;
    },
  );
  if (!done) redirect("/app/parametres?conditions=gerant#conditions");
  await audit({ orgId: ctx.org.id, userId: ctx.user.id, action: "agence.conditions_acceptees", details: { cgv: done.cgv, contrat_traitement: done.dpa } });
  revalidatePath("/app", "layout");
  redirect("/app/parametres?conditions=ok#conditions");
}
