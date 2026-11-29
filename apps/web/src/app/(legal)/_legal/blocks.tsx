/**
 * Éléments communs des textes légaux (D-077).
 *
 * Règle : aucune information sur la société n'est inventée. Tant qu'un champ n'est pas rempli, il
 * s'affiche entre crochets, surligné (« [Raison sociale] »). Pour le remplir, renseigner `value`
 * dans COMPANY ci-dessous : le texte s'affiche alors normalement sur toutes les pages.
 * Liste des champs et des points à valider : docs/legal/a-relire-par-l-avocat.md.
 */
import type { ReactNode } from "react";

/** Champ à remplir ou point à confirmer, affiché entre crochets et surligné. */
export function Blank({ children }: { children: ReactNode }) {
  return <span className="legal-blank">[{children}]</span>;
}

type Field = { label: string; value: string | null };

export const COMPANY = {
  name: { label: "Raison sociale", value: null },
  form: { label: "Forme juridique", value: null },
  capital: { label: "Montant du capital social", value: null },
  address: { label: "Adresse du siège social", value: null },
  rcs: { label: "Ville et numéro d'immatriculation au RCS", value: null },
  siret: { label: "Numéro SIRET", value: null },
  vat: { label: "Numéro de TVA intracommunautaire", value: null },
  director: { label: "Nom et qualité du directeur de la publication", value: null },
  email: { label: "Adresse e-mail de contact", value: null },
  phone: { label: "Numéro de téléphone", value: null },
  privacyEmail: { label: "Adresse e-mail pour les données personnelles", value: null },
  dpo: { label: "Délégué à la protection des données : nom et coordonnées, s'il est désigné", value: null },
  court: { label: "Ville du tribunal compétent", value: null },
  mediator: { label: "Nom, adresse et site du médiateur de la consommation", value: null },
} satisfies Record<string, Field>;

export type CompanyField = keyof typeof COMPANY;

export function Co({ f }: { f: CompanyField }) {
  const field: Field = COMPANY[f];
  return field.value ? <>{field.value}</> : <Blank>{field.label}</Blank>;
}

/** Tableau lisible sur téléphone : il défile dans son cadre, atteignable au clavier. */
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="legal-table">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i}>
              {cells.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// --- Sous-traitants ultérieurs (politique de confidentialité et contrat de traitement) ----------

export interface Subprocessor {
  name: string;
  entity: ReactNode;
  service: ReactNode;
  data: ReactNode;
  location: ReactNode;
  safeguards: ReactNode;
  /** Reçoit-il des données des clients des agences (sous-traitant ultérieur au sens du contrat) ? */
  agencyData: boolean;
}

export const SUBPROCESSORS: Subprocessor[] = [
  {
    name: "Vercel",
    entity: (
      <>
        Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis <Blank>adresse à revérifier sur la page officielle de Vercel</Blank>
      </>
    ),
    service: "Hébergement et exécution du site et du logiciel.",
    data: (
      <>
        Toutes les données affichées ou envoyées par le site transitent par ses serveurs. Journaux techniques des requêtes (dont l&apos;adresse IP) :{" "}
        <Blank>durée de conservation chez Vercel à confirmer</Blank>.
      </>
    ),
    location: (
      <>
        Fonctions du site exécutées dans la région de Paris (France) ; réseau de diffusion de Vercel <Blank>localisation des points de présence à confirmer</Blank>.
      </>
    ),
    safeguards: <Blank>Société établie aux États-Unis : garanties à confirmer (avenant de traitement de Vercel, clauses contractuelles types, certification au cadre de protection des données UE-États-Unis)</Blank>,
    agencyData: true,
  },
  {
    name: "Supabase",
    entity: <Blank>Entité contractante et adresse à confirmer (Supabase Pte. Ltd. ou Supabase, Inc.)</Blank>,
    service: "Base de données PostgreSQL : toutes les données du service, photos des biens comprises.",
    data: "Comptes, agences, données des clients des agences, journaux, photos.",
    location: (
      <>
        Région eu-west-3 (Paris, France) <Blank>infrastructure sous-jacente à confirmer</Blank>.
      </>
    ),
    safeguards: <Blank>Garanties à confirmer selon l&apos;entité contractante et l&apos;avenant de traitement de Supabase (accès possible depuis l&apos;étranger pour l&apos;assistance)</Blank>,
    agencyData: true,
  },
  {
    name: "Anthropic",
    entity: <Blank>Entité contractante à confirmer (Anthropic, PBC, États-Unis, ou son entité européenne)</Blank>,
    service: "Modèle d'intelligence artificielle Claude, pour l'assistant IA, la rédaction et l'analyse des annonces, les messages de relance et le récap rédigé, seulement lorsque ces fonctions sont activées.",
    data: (
      <>
        Assistant : la question et les 10 derniers messages de la conversation, le prénom et le rôle de l&apos;utilisateur, le nom de l&apos;agence, les biens que
        l&apos;utilisateur peut voir (adresse, type, surface, pièces, prix, statut, mandat, classe énergie ; 60 au plus), les critères anonymes des recherches
        d&apos;acquéreurs (40 au plus) et les chiffres d&apos;activité de la semaine. Agents d&apos;IA : caractéristiques du bien avec la ville et le code postal
        seulement, chiffres du marché, texte de l&apos;annonce. Jamais le nom, l&apos;e-mail ni le téléphone d&apos;un contact.
      </>
    ),
    location: <Blank>États-Unis, à confirmer</Blank>,
    safeguards: (
      <Blank>
        Garanties de transfert, absence d&apos;utilisation des données pour entraîner les modèles et durée de conservation chez Anthropic à confirmer dans ses
        conditions commerciales et son avenant de traitement
      </Blank>
    ),
    agencyData: true,
  },
  {
    name: "Brevo",
    entity: <Blank>Entité contractante et adresse à confirmer</Blank>,
    service: "Envoi des e-mails du service (vérification de l'adresse, mot de passe oublié, invitations). En cours de branchement : n'est pas encore utilisé.",
    data: "Adresse e-mail et nom du destinataire, contenu de l'e-mail.",
    location: <Blank>À confirmer</Blank>,
    safeguards: <Blank>Avenant de traitement à signer avant la mise en service</Blank>,
    agencyData: true,
  },
  {
    name: "Stripe",
    entity: <Blank>Entité contractante à confirmer (pour un compte ouvert en France : en principe Stripe Payments Europe, Limited, Irlande)</Blank>,
    service: "Paiement des abonnements, factures, portail de gestion de l'abonnement.",
    data: "Nom et e-mail du gérant, adresse de facturation, numéro de TVA, moyen de paiement (saisi directement chez Stripe), factures. Aucune donnée des clients de l'agence.",
    location: <Blank>À confirmer</Blank>,
    safeguards: <Blank>À confirmer dans le contrat Stripe (Stripe agit aussi comme responsable de traitement pour ses propres obligations, par exemple la lutte contre la fraude)</Blank>,
    agencyData: false,
  },
];

export function SubprocessorTable({ which }: { which: "all" | "agency" }) {
  const list = SUBPROCESSORS.filter((s) => which === "all" || s.agencyData);
  return (
    <Table
      caption={which === "all" ? "Prestataires qui reçoivent des données personnelles" : "Sous-traitants ultérieurs autorisés"}
      head={["Prestataire", "Rôle", "Données concernées", "Localisation", "Entité et garanties"]}
      rows={list.map((s) => [
        s.name,
        s.service,
        s.data,
        s.location,
        <>
          {s.entity}. {s.safeguards}
        </>,
      ])}
    />
  );
}

/** Services publics que le serveur ou le navigateur interroge (ils ne sont pas des sous-traitants). */
export function PublicServices() {
  return (
    <ul>
      <li>
        <strong>Géoplateforme de l&apos;IGN</strong> (data.geopf.fr) : le serveur lui transmet l&apos;adresse d&apos;un bien saisie, pour la vérifier dans la
        Base Adresse Nationale. Sur la page « Carte », le navigateur charge directement les fonds de carte depuis ce service, qui reçoit donc l&apos;adresse IP de
        l&apos;utilisateur.
      </li>
      <li>
        <strong>ADEME</strong> (diagnostics de performance énergétique), <strong>Géorisques</strong> et <strong>API Géo</strong> (communes) : le serveur leur
        transmet l&apos;identifiant d&apos;adresse, la position ou la commune d&apos;un bien.
      </li>
      <li>Aucun nom, e-mail ni téléphone n&apos;est transmis à ces services.</li>
    </ul>
  );
}
