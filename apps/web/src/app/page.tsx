/**
 * Page d'accueil publique (D-057, refonte sobre D-075) : ce que fait le logiciel, d'où viennent
 * les chiffres, les tarifs et les questions fréquentes. Aucune animation de spectacle, aucune
 * maquette : les images sont des captures du logiciel (agence de démonstration, ventes DVF
 * réelles), signalées comme telles. Chaque affirmation chiffrée doit être vraie aujourd'hui.
 */
import { METRIC_LABELS, monthlyPrice, PLANS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/agency/context";
import { aiConfig } from "@/lib/ai/config";
import { PAID_PLANS } from "@/lib/billing/stripe";
import { fmt } from "@/lib/format";
import { buttonClass } from "@/ui/button";
import { cn } from "@/ui/cn";
import { LogoMark } from "@/ui/logo";
import { VisitBeacon } from "./_site/visit-beacon";
import "./_site/site.css";

export const metadata: Metadata = {
  title: { absolute: "ImmoPilot, logiciel de gestion pour agences immobilières" },
  description:
    "Biens et mandats, acquéreurs, prospection, carte des ventes réelles (DVF) et analyse du prix de chaque bien. Essai gratuit de 14 jours, sans carte bancaire.",
};

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const h2 = "font-display text-[30px] font-semibold leading-[1.12] tracking-[-0.012em] text-ink sm:text-[38px]";

/**
 * Capture du logiciel, en clair ou en sombre selon le réglage de l'appareil. Les captures sont
 * prises à 1,5 fois la taille d'écran : elles ne sont jamais agrandies au-delà (netteté).
 * « window » : la fenêtre entière, encadrée ; sinon un bloc recadré, posé tel quel.
 */
function Shot({ name, alt, w, h, window = false, eager = false }: { name: string; alt: string; w: number; h: number; window?: boolean; eager?: boolean }) {
  const img = (
    <picture>
      <source srcSet={`/accueil/${name}-sombre.jpg`} media="(prefers-color-scheme: dark)" />
      <img src={`/accueil/${name}.jpg`} alt={alt} width={w} height={h} loading={eager ? "eager" : "lazy"} decoding="async" className="block h-auto w-full" />
    </picture>
  );
  if (window) {
    return <div className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-[0_24px_48px_-32px_rgb(28_26_23/0.35)]">{img}</div>;
  }
  return <div className="w-full" style={{ maxWidth: Math.round(w / 1.5) }}>{img}</div>;
}

const FEATURES: { name: string; w: number; h: number; title: string; text: string; points: string[]; alt: string }[] = [
  {
    name: "fiche",
    w: 680,
    h: 988,
    title: "Le prix de chaque bien, comparé aux ventes réelles",
    text: "ImmoPilot cherche les ventes comparables autour de l'adresse dans les données DVF et en tire une fourchette. Il la compare au prix affiché et à la médiane de la commune sur 24 mois, puis indique si le bien est sous le marché, dans le marché ou au-dessus.",
    points: [
      "Le nombre de ventes utilisées est toujours indiqué.",
      "Rendement locatif brut estimé avec les loyers de l'ANIL, risques recensés par Géorisques, zone A, B ou C.",
      "Un repère pour discuter avec le vendeur, pas une expertise : la fiche le précise.",
    ],
    alt: "Analyse du marché d'un bien dans ImmoPilot : fourchette estimée à partir de 85 ventes comparables, médiane de la commune, rendement locatif, risques et zonage",
  },
  {
    name: "acquereurs",
    w: 1007,
    h: 893,
    title: "Les acquéreurs de toute l'agence, rapprochés de chaque bien",
    text: "Chaque acquéreur a ses critères : type de bien, budget, surface, pièces, secteur, équipements. À la création d'un bien, ImmoPilot le compare aux recherches de toute l'agence et crée une tâche pour le négociateur qui suit chaque acquéreur concerné.",
    points: [
      "L'acquéreur privé d'un collègue reste anonyme : vous voyez seulement qui le suit.",
      "Les accords de contact (téléphone, e-mail) sont enregistrés avec leur date et leur preuve.",
      "Aucun critère lié aux personnes, seulement le bien recherché.",
    ],
    alt: "Acquéreurs correspondants à un bien dans ImmoPilot : trois acquéreurs de l'agence, avec leur score de correspondance",
  },
  {
    name: "prospection",
    w: 1329,
    h: 840,
    title: "Prospection, mandats et affaires suivis au même endroit",
    text: "Les biens que vous voulez rentrer, du premier contact au mandat. Les mandats, avec leur date de fin. Les affaires, de l'offre à l'acte, avec les échéances à surveiller.",
    points: [
      "Appel et e-mail de prospection proposés seulement si le propriétaire a donné son accord (règle en vigueur depuis le 11 août 2026).",
      "Rappel à l'approche de la date de fin de mandat que vous avez saisie.",
      "Échéances indicatives des affaires : fin du délai de rétractation, obtention du prêt, signature de l'acte.",
    ],
    alt: "Liste de prospection dans ImmoPilot : biens repérés avec leur statut (rendez-vous obtenu, à contacter) et le négociateur qui les suit",
  },
];

const MORE: { title: string; text: string }[] = [
  { title: "Agenda et visites", text: "Rendez-vous de l'équipe, comptes rendus de visite rédigés pour le vendeur sans l'identité des visiteurs, export vers votre agenda (.ics)." },
  { title: "Annonces", text: "Texte de l'annonce et contrôle des mentions obligatoires (DPE, honoraires, copropriété). Export au format SeLoger (Poliris) pour les portails et les passerelles." },
  { title: "Page « Estimez votre bien »", text: "Une page à votre nom où un propriétaire obtient une première fourchette. Sa demande arrive dans votre prospection, avec son accord pour être recontacté." },
  { title: "Équipe et droits", text: "Cinq rôles, du gérant à la lecture seule. Chaque contact et chaque bien est privé ou partagé avec l'agence." },
  { title: "Agents automatiques", text: "Une fois par jour, ils relèvent les mandats et les échéances qui approchent, les contacts en double et les fiches incomplètes, et préparent les tâches. Rien ne part sans votre accord." },
  { title: "Sécurité", text: "Les données de chaque agence sont séparées dans la base. Double authentification, journal d'audit, export de vos fiches en CSV par le gérant." },
];

const SOURCES: { data: string; source: string; use: string }[] = [
  { data: "Ventes immobilières", source: "Demandes de valeurs foncières (DGFiP, Etalab)", use: "Fourchettes de prix, médianes par commune, ventes sur la carte (sans adresse)" },
  { data: "Diagnostics énergétiques", source: "ADEME", use: "Classe énergie et climat déclarée au DPE" },
  { data: "Risques", source: "Géorisques (BRGM, ministère de la Transition écologique)", use: "Risques de la commune et de l'adresse" },
  { data: "Loyers", source: "Carte des loyers : estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin", use: "Rendement locatif brut indicatif" },
  { data: "Adresses", source: "Base Adresse Nationale", use: "Adresse vérifiée et position du bien" },
  { data: "Cartes", source: "IGN (Géoplateforme)", use: "Plan et vue satellite" },
  { data: "Zonage A, B, C", source: "Ministère chargé du Logement", use: "Zone d'investissement locatif de la commune" },
];

function seatsAnswer(): string {
  const single = PAID_PLANS.filter((id) => PLANS[id].quotas.membres === 1).map((id) => PLANS[id].name);
  const team = PAID_PLANS.filter((id) => (PLANS[id].quotas.membres ?? 0) > 1).map((id) => PLANS[id]);
  const parts = [`${single.join(", ").replace(/, ([^,]*)$/, " et $1")} : un utilisateur.`];
  for (const plan of team) {
    parts.push(
      `${plan.name} : ${plan.quotas.membres} utilisateurs inclus${plan.extraSeatEur ? `, puis ${fmt.euros(plan.extraSeatEur)} HT par mois et par utilisateur supplémentaire` : ""}.`,
    );
  }
  return parts.join(" ");
}

export default async function Home() {
  const session = await getSession();
  const loggedIn = Boolean(session);
  const aiOn = aiConfig().enabled;
  // Prix d'entrée pour une agence : la formule Investisseur (particuliers) n'en fait pas partie.
  const fromPrice = Math.min(...PAID_PLANS.filter((id) => id !== "investisseur").map((id) => monthlyPrice(PLANS[id]) ?? Infinity));

  const faq = [
    {
      q: "Comment fonctionne l'essai gratuit ?",
      a: "Vous créez votre compte et l'espace de votre agence, puis vous utilisez ImmoPilot pendant 14 jours, sans carte bancaire. Pour continuer ensuite, vous choisissez une formule ; sans formule, l'accès au logiciel est suspendu mais vos données restent conservées.",
    },
    {
      q: "D'où viennent les prix et les ventes affichés ?",
      a: "Des bases publiques listées plus haut : DVF pour les ventes, l'ADEME pour les diagnostics, Géorisques pour les risques, l'ANIL pour les loyers. Chaque chiffre indique sa source et sa date. Les estimations sont des repères, pas des expertises.",
    },
    {
      q: "Les annonces des portails immobiliers sont-elles affichées ?",
      a: "Non. ImmoPilot affiche vos biens et les ventes réelles publiques ; il ne copie pas les annonces des portails.",
    },
    { q: "Combien d'utilisateurs par formule ?", a: seatsAnswer() },
    {
      q: "Puis-je arrêter quand je veux ?",
      a: "Oui. Les formules sont mensuelles et sans engagement : le gérant gère ou arrête l'abonnement depuis son espace. Sans formule, l'accès au logiciel est suspendu mais les données de l'agence restent conservées.",
    },
    {
      q: "Puis-je récupérer mes données ?",
      a: "Oui. Le gérant exporte en fichiers CSV, lisibles par Excel : contacts, biens, recherches d'acquéreurs, accords de contact, tâches, rendez-vous, affaires et comptes rendus de visite. Les photos ne sont pas encore incluses. L'export demande la double authentification.",
    },
    {
      q: "ImmoPilot utilise-t-il l'intelligence artificielle ?",
      a: aiOn
        ? "Pour trois usages : l'assistant, qui répond à vos questions sur le logiciel et sur vos biens ; la rédaction d'annonces, que vous approuvez avant qu'elles soient enregistrées ; l'analyse du prix des annonces. Le modèle est Claude, d'Anthropic. Aucun nom, téléphone ni e-mail de vos contacts ne lui est transmis. Les échanges sont décomptés du quota de votre formule."
        : "Les fonctions d'IA (assistant, rédaction et analyse des annonces) sont prêtes mais pas encore ouvertes. Tout le reste fonctionne sans IA, y compris les agents automatiques, qui appliquent des règles fixes.",
    },
  ];

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <VisitBeacon />
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-[var(--shadow-pop)]"
      >
        Aller au contenu
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas">
        <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <LogoMark className="size-7 text-ink" />
            <span className="text-[15px] font-semibold tracking-[-0.01em]">ImmoPilot</span>
          </Link>
          <nav aria-label="Sections du site" className="hidden items-center gap-7 text-sm text-ink-muted md:flex">
            {[
              ["#logiciel", "Le logiciel"],
              ["#donnees", "Les données"],
              ["#tarifs", "Tarifs"],
              ["#questions", "Questions"],
            ].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-ink">
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {loggedIn ? null : (
              <Link href="/connexion" className="hidden px-2 text-sm font-medium text-ink-muted hover:text-ink sm:inline-block">
                Se connecter
              </Link>
            )}
            <Link href={loggedIn ? "/app" : "/inscription"} className={buttonClass("primary", "md")}>
              {loggedIn ? "Ouvrir ImmoPilot" : "Essai gratuit"}
            </Link>
          </div>
        </div>
      </header>

      <main id="contenu">
        {/* Ouverture : ce qu'est le produit, pour qui, et les faits utiles avant de cliquer. */}
        <section aria-labelledby="titre-accueil" className="pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className={cn(container, "grid gap-12 lg:grid-cols-12 lg:items-end")}>
            <div className="lg:col-span-7">
              <h1 id="titre-accueil" className="font-display text-[38px] font-semibold leading-[1.06] tracking-[-0.018em] text-ink sm:text-[54px]">
                Le logiciel de gestion des agences immobilières indépendantes
              </h1>
              <p className="mt-6 max-w-[38rem] text-[17px] leading-relaxed text-ink-muted">
                Vos biens et vos mandats, vos acquéreurs et vos vendeurs, la prospection, l&apos;agenda et les affaires en cours. Pour chaque bien,
                ImmoPilot compare le prix affiché aux ventes réelles du quartier.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={loggedIn ? "/app" : "/inscription"} className={buttonClass("primary", "md", "h-11 px-5 text-[15px]")}>
                  {loggedIn ? "Ouvrir ImmoPilot" : "Démarrer l'essai gratuit"}
                </Link>
                <a href="#tarifs" className={buttonClass("secondary", "md", "h-11 px-5 text-[15px]")}>
                  Voir les tarifs
                </a>
              </div>
            </div>
            <dl className="divide-y divide-line border-y border-line text-sm lg:col-span-5">
              {[
                ["Essai", "14 jours gratuits, sans carte bancaire"],
                ["Prix", `À partir de ${fmt.euros(fromPrice)} HT par mois pour une agence, sans engagement`],
                ["Données", "Ventes DVF, diagnostics de l'ADEME, Géorisques, loyers de l'ANIL"],
                ["Accès", "Dans le navigateur, sur ordinateur et sur téléphone"],
              ].map(([k, value]) => (
                <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
                  <dt className="text-ink-subtle">{k}</dt>
                  <dd className="text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className={cn(container, "mt-14")}>
            <Shot
              name="carte"
              w={2160}
              h={1350}
              window
              eager
              alt="Carte des biens dans ImmoPilot : les biens de l'agence avec leur prix, les ventes réelles autour (DVF) et, à gauche, la liste filtrée"
            />
            <p className="mt-3 text-xs text-ink-subtle">Captures du logiciel. Biens d&apos;une agence de démonstration ; ventes réelles issues des données DVF.</p>
          </div>
        </section>

        <section id="logiciel" aria-labelledby="titre-logiciel" className="scroll-mt-16 border-t border-line py-20 sm:py-28">
          <div className={container}>
            <h2 id="titre-logiciel" className={h2}>
              Ce que fait ImmoPilot
            </h2>
            <div className="mt-14 space-y-20 sm:space-y-24">
              {FEATURES.map((f, i) => (
                <article key={f.name} className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                  <div className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-2")}>
                    <h3 className="font-display text-[24px] font-semibold leading-[1.2] tracking-[-0.01em] text-ink sm:text-[27px]">{f.title}</h3>
                    <p className="mt-4 text-[15.5px] leading-relaxed text-ink-muted">{f.text}</p>
                    <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[14.5px] leading-relaxed text-ink">
                      {f.points.map((p) => (
                        <li key={p} className="flex gap-3">
                          <span aria-hidden className="mt-[0.6em] h-px w-3 shrink-0 bg-ink-subtle" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={cn("flex lg:col-span-7", i % 2 === 1 ? "lg:order-1 lg:justify-start" : "lg:justify-end")}>
                    <Shot name={f.name} alt={f.alt} w={f.w} h={f.h} />
                  </div>
                </article>
              ))}
            </div>

            <h3 className="mt-24 text-[15px] font-semibold text-ink">Et aussi</h3>
            <div className="mt-5 grid gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-3">
              {MORE.map((m) => (
                <div key={m.title}>
                  <h4 className="text-[15px] font-semibold text-ink">{m.title}</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{m.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="donnees" aria-labelledby="titre-donnees" className="scroll-mt-16 border-t border-line bg-surface py-20 sm:py-28">
          <div className={cn(container, "grid gap-10 lg:grid-cols-12")}>
            <div className="lg:col-span-4">
              <h2 id="titre-donnees" className={h2}>
                D&apos;où viennent les chiffres
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-ink-muted">
                Des données publiques, sous licence ouverte. Dans le logiciel, chaque chiffre indique sa source et sa date. ImmoPilot ne copie pas les annonces des
                portails.
              </p>
            </div>
            <div className="lg:col-span-8">
              <table className="w-full border-collapse text-left text-sm">
                <caption className="sr-only">Sources des données utilisées par ImmoPilot</caption>
                <thead>
                  <tr className="border-b border-line-strong text-ink-muted">
                    <th scope="col" className="py-2.5 pr-4 font-medium">Donnée</th>
                    <th scope="col" className="hidden py-2.5 pr-4 font-medium sm:table-cell">Source</th>
                    <th scope="col" className="py-2.5 font-medium">Dans ImmoPilot</th>
                  </tr>
                </thead>
                <tbody>
                  {SOURCES.map((s) => (
                    <tr key={s.data} className="border-b border-line align-top">
                      <th scope="row" className="py-3.5 pr-4 font-semibold text-ink">
                        {s.data}
                        <span className="mt-0.5 block font-normal text-ink-muted sm:hidden">{s.source}</span>
                      </th>
                      <td className="hidden py-3.5 pr-4 text-ink-muted sm:table-cell">{s.source}</td>
                      <td className="py-3.5 text-ink">{s.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="tarifs" aria-labelledby="titre-tarifs" className="scroll-mt-16 border-t border-line py-20 sm:py-28">
          <div className={container}>
            <div className="max-w-2xl">
              <h2 id="titre-tarifs" className={h2}>
                Tarifs
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-ink-muted">
                Prix hors taxes, par mois, sans engagement. 14 jours d&apos;essai gratuit, sans carte bancaire.
              </p>
            </div>
            <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
              {PAID_PLANS.map((id) => {
                const plan = PLANS[id];
                const team = (plan.quotas.membres ?? 0) > 1;
                return (
                  <div key={id} className="flex flex-col bg-surface p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[17px] font-semibold text-ink">{plan.name}</h3>
                      {team ? <span className="rounded-[var(--radius-tag)] border border-line-strong px-1.5 py-0.5 text-xs font-medium text-ink-muted">Pour une équipe</span> : null}
                    </div>
                    <p className="mt-4">
                      <span className="tabular text-[34px] font-semibold tracking-[-0.02em] text-ink">{fmt.euros(monthlyPrice(plan) ?? 0)}</span>
                      <span className="text-sm text-ink-muted"> HT / mois</span>
                    </p>
                    <p className="mt-2 min-h-10 text-sm text-ink-muted">{plan.description}</p>
                    <ul className="mt-5 flex-1 space-y-2 border-t border-line pt-5 text-sm">
                      {(Object.keys(plan.quotas) as (keyof typeof plan.quotas)[]).map((m) => {
                        const q = plan.quotas[m];
                        const ai = m === "copilot" || m === "annonces_ia";
                        return (
                          <li key={m} className="flex items-baseline justify-between gap-3">
                            <span className="text-ink-muted">
                              {METRIC_LABELS[m].replace(" ce mois-ci", "")}
                              {ai && q && !aiOn ? <span className="ml-1.5 whitespace-nowrap text-xs text-ink-subtle">(bientôt)</span> : null}
                            </span>
                            <span className="tabular shrink-0 font-medium text-ink">{q === null ? "Illimité" : q === 0 ? "—" : fmt.number(q)}</span>
                          </li>
                        );
                      })}
                    </ul>
                    <Link href={loggedIn ? "/abonnement" : "/inscription"} className={buttonClass("secondary", "md", "mt-7 w-full")}>
                      {loggedIn ? `Choisir ${plan.name}` : "Commencer l'essai"}
                    </Link>
                  </div>
                );
              })}
            </div>
            <p className="mt-5 text-sm text-ink-muted">
              Au-delà des échanges d&apos;IA inclus : 2 € HT les 100 échanges, 0,20 € HT l&apos;annonce rédigée, avec un plafond mensuel fixé par le gérant.
            </p>
          </div>
        </section>

        <section id="questions" aria-labelledby="titre-questions" className="scroll-mt-16 border-t border-line py-20 sm:py-28">
          <div className={cn(container, "grid gap-10 lg:grid-cols-12")}>
            <div className="lg:col-span-4">
              <h2 id="titre-questions" className={h2}>
                Questions fréquentes
              </h2>
            </div>
            <div className="site-faq border-t border-line lg:col-span-8">
              {faq.map((item) => (
                <details key={item.q} className="border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-[15.5px] font-medium text-ink">
                    {item.q}
                    <svg viewBox="0 0 24 24" className="faq-plus size-4 shrink-0 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </summary>
                  <p className="max-w-[42rem] pb-6 pr-10 text-[15px] leading-relaxed text-ink-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="titre-fin" className="border-t border-line bg-surface py-16 sm:py-20">
          <div className={cn(container, "flex flex-wrap items-end justify-between gap-8")}>
            <div className="max-w-2xl">
              <h2 id="titre-fin" className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink sm:text-[34px]">
                Essayez ImmoPilot avec les biens de votre agence
              </h2>
              <p className="mt-3 text-[15.5px] text-ink-muted">14 jours gratuits, sans carte bancaire. Il suffit d&apos;une adresse e-mail et du nom de votre agence.</p>
            </div>
            <Link href={loggedIn ? "/app" : "/inscription"} className={buttonClass("primary", "md", "h-11 px-5 text-[15px]")}>
              {loggedIn ? "Ouvrir ImmoPilot" : "Créer l'espace de mon agence"}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-10 text-sm text-ink-muted">
        <div className={cn(container, "flex flex-col gap-6 md:flex-row md:items-start md:justify-between")}>
          <div className="max-w-md space-y-3">
            <span className="inline-flex items-center gap-2.5 text-ink">
              <LogoMark className="size-6" />
              <span className="text-[15px] font-semibold tracking-[-0.01em]">ImmoPilot</span>
            </span>
            <p>Logiciel de gestion pour les agences immobilières indépendantes.</p>
            <p>Données publiques : DVF (DGFiP), ADEME, Géorisques, ANIL, BAN, IGN, sous licence ouverte.</p>
          </div>
          <nav aria-label="Liens du pied de page" className="flex flex-wrap gap-x-6 gap-y-2 md:flex-col">
            <a href="#logiciel" className="hover:text-ink">Le logiciel</a>
            <a href="#donnees" className="hover:text-ink">Les données</a>
            <a href="#tarifs" className="hover:text-ink">Tarifs</a>
            <a href="#questions" className="hover:text-ink">Questions fréquentes</a>
            <Link href="/connexion" className="hover:text-ink">Se connecter</Link>
          </nav>
        </div>
        <p className={cn(container, "mt-8")}>© {new Date().getFullYear()} ImmoPilot</p>
      </footer>
    </div>
  );
}
