/**
 * Politique de confidentialité — projet à faire relire par un avocat (D-077). Les durées de
 * conservation sont celles réellement appliquées par la base (migrations 0028, 0029, 0031 et le
 * chantier « conservation ») ; ce qui n'est pas encore décidé reste entre crochets.
 */
import { LEGAL_DOCUMENTS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { Blank, Co, PublicServices, SubprocessorTable, Table } from "../_legal/blocks";
import { LegalPage, type LegalSection } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description: "Données personnelles traitées par ImmoPilot : finalités, bases légales, durées de conservation, prestataires et droits.",
};

const L = LEGAL_DOCUMENTS;
const CONSERVATION_RULE = "Règle du chantier « conservation », à vérifier en ligne avant publication";

const intro = (
  <p>
    Cette politique explique quelles données personnelles <Co f="name" /> (« ImmoPilot », « nous ») traite quand vous visitez le site, créez un compte ou
    utilisez le logiciel ImmoPilot, pourquoi, combien de temps, avec quels prestataires, et comment exercer vos droits.
  </p>
);

const sections: LegalSection[] = [
  {
    id: "responsable",
    title: "Qui est responsable de vos données",
    body: (
      <>
        <p>
          Le responsable de traitement est <Co f="name" />, <Co f="address" />. Pour toute question sur vos données : <Co f="privacyEmail" />.
        </p>
        <p>
          Délégué à la protection des données : <Co f="dpo" />.
        </p>
      </>
    ),
  },
  {
    id: "roles",
    title: "Deux rôles différents",
    body: (
      <>
        <p>ImmoPilot traite des données personnelles dans deux rôles distincts.</p>
        <ul>
          <li>
            <strong>Responsable de traitement</strong> pour ses propres traitements : comptes des utilisateurs, connexion et sécurité, abonnements et facturation,
            mesure d&apos;audience du site, assistance. Ils sont décrits dans cette politique.
          </li>
          <li>
            <strong>Sous-traitant</strong> des agences pour les données qu&apos;elles enregistrent sur leurs clients et prospects (vendeurs, acquéreurs, bailleurs,
            locataires…), y compris les demandes reçues par leur page « Estimez votre bien ». C&apos;est alors l&apos;agence qui est responsable de traitement : elle
            décide des finalités et des durées, et répond aux demandes des personnes. ImmoPilot ne traite ces données que sur ses instructions, selon le{" "}
            <Link href={L.dpa.path}>contrat de traitement des données</Link>, et ne les utilise jamais pour son propre compte.
          </li>
        </ul>
        <p>
          Si vous êtes client ou prospect d&apos;une agence qui utilise ImmoPilot, adressez vos demandes à cette agence. Si vous nous écrivez, nous lui transmettons
          votre demande.
        </p>
      </>
    ),
  },
  {
    id: "traitements",
    title: "Ce que nous traitons, pourquoi et sur quelle base",
    body: (
      <Table
        caption="Traitements dont ImmoPilot est responsable"
        head={["Finalité", "Données", "Base légale"]}
        rows={[
          [
            "Créer et gérer votre compte, vous connecter",
            "Nom et prénom, adresse e-mail, mot de passe (conservé sous forme d'empreinte, jamais en clair), agences dont vous êtes membre et rôle, dates de création.",
            <>
              Exécution du contrat (article 6.1.b du RGPD) pour le gérant qui souscrit ; intérêt légitime (article 6.1.f) à fournir à l&apos;agence les accès
              qu&apos;elle demande pour ses membres invités <Blank>à valider</Blank>.
            </>,
          ],
          [
            "Sécuriser l'accès au service",
            "Sessions de connexion (identifiant, adresse IP, navigateur, dates), compteurs de tentatives par adresse IP, secret de double authentification (chiffré) et codes de secours, jetons de vérification.",
            "Intérêt légitime à protéger les comptes et les données (article 6.1.f) et obligation de sécurité (article 32).",
          ],
          [
            "Gérer l'abonnement et la facturation",
            "Nom et e-mail du gérant, agence, formule, statut et échéances de l'abonnement, identifiant client chez Stripe. Adresse de facturation, numéro de TVA et moyen de paiement sont saisis et conservés chez Stripe.",
            "Exécution du contrat ; obligation légale de conservation des pièces comptables (article 6.1.c).",
          ],
          [
            "Prouver l'acceptation des CGV et du contrat de traitement par l'agence",
            "Agence, versions des textes, identifiant, nom et e-mail du gérant, date et heure.",
            "Intérêt légitime à conserver la preuve du contrat.",
          ],
          [
            "Appliquer les quotas d'IA et facturer les crédits à l'usage",
            "Pour chaque appel à l'IA : agence, utilisateur, fonction, modèle, statut, nombre de jetons, coût, date. Jamais le texte des questions ni des réponses.",
            "Exécution du contrat.",
          ],
          [
            "Mesurer l'audience du site, sans cookie",
            <>Jour, page vue, nom du site d&apos;origine, empreinte du visiteur valable une journée (voir <a href="#audience">« Mesure d&apos;audience sans cookie »</a>).</>,
            <>
              Intérêt légitime à connaître la fréquentation du site <Blank>qualification au regard de l&apos;article 82 de la loi Informatique et Libertés à valider</Blank>.
            </>,
          ],
          [
            "Limiter les abus de la page « Estimez votre bien »",
            "Empreinte de l'adresse IP de l'expéditeur (jamais l'adresse elle-même), date.",
            "Intérêt légitime à protéger le service et les agences contre les envois automatisés.",
          ],
          [
            "Piloter la plateforme",
            "Totaux et séries par jour ; liste des agences avec leur nom, date de création, formule, situation de l'abonnement, nombre d'utilisateurs et jour de la dernière connexion connue. Aucune donnée des clients des agences.",
            "Intérêt légitime à suivre l'activité de la plateforme.",
          ],
          [
            "Répondre à vos demandes et assurer l'assistance",
            "Vos messages et les informations nécessaires pour y répondre.",
            "Intérêt légitime ; exécution du contrat pour les clients.",
          ],
          [
            "Vous envoyer les e-mails du service (vérification de l'adresse, mot de passe oublié, invitations)",
            "Adresse e-mail, nom, contenu du message.",
            <>
              Exécution du contrat. <Blank>Envoi d&apos;e-mails en cours de branchement : pas encore en service</Blank>
            </>,
          ],
        ]}
      />
    ),
  },
  {
    id: "audience",
    title: "Mesure d'audience sans cookie",
    body: (
      <>
        <p>
          Nous comptons les visites de l&apos;accueil, des pages de connexion et d&apos;inscription et des pages « Estimez votre bien » des agences, avec un compteur
          développé par nos soins. Aucun outil d&apos;audience extérieur n&apos;est utilisé.
        </p>
        <ul>
          <li>Le compteur ne dépose aucun cookie et n&apos;écrit rien dans votre navigateur.</li>
          <li>
            Il enregistre le jour, la page vue et le nom du site d&apos;où vous venez (par exemple « google.com »), jamais l&apos;adresse complète de la page
            d&apos;origine.
          </li>
          <li>
            Pour compter les visiteurs uniques, le serveur calcule une empreinte à sens unique de votre adresse IP et de votre navigateur, mélangés à une valeur
            secrète qui change chaque jour. Votre adresse IP n&apos;est jamais enregistrée, et l&apos;empreinte change le lendemain : il est impossible de vous suivre
            d&apos;un jour à l&apos;autre ou de vous relier à un compte.
          </li>
          <li>
            Les visiteurs dont le navigateur demande à ne pas être suivis (réglages « Global Privacy Control » ou « Do Not Track ») ne sont pas comptés, ni les
            robots.
          </li>
          <li>Ces données sont effacées au bout de 13 mois.</li>
        </ul>
        <p>Le logiciel des agences et les présentes pages légales ne sont pas comptés.</p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies et stockage dans le navigateur",
    body: (
      <>
        <p>Le site n&apos;utilise que des cookies strictement nécessaires à la connexion, qui ne demandent pas votre consentement :</p>
        <ul>
          <li>un cookie de session, posé quand vous vous connectez, valable 7 jours au plus, effacé à la déconnexion ;</li>
          <li>un cookie temporaire, valable 10 minutes, pendant la saisie du code de double authentification.</li>
        </ul>
        <p>
          Aucun cookie de publicité, de réseau social ou de mesure d&apos;audience n&apos;est utilisé, et le site n&apos;enregistre rien d&apos;autre dans votre
          navigateur. Le paiement se fait sur la page de Stripe, qui applique sa propre politique.
        </p>
      </>
    ),
  },
  {
    id: "ia",
    title: "Intelligence artificielle",
    body: (
      <>
        <p>
          Lorsqu&apos;elles sont activées, les fonctions d&apos;IA (assistant, rédaction et analyse des annonces, messages de relance, récap rédigé) envoient des
          informations au modèle Claude de la société Anthropic, sous-traitant ultérieur. Ce qui est envoyé est décrit dans le tableau des <a href="#destinataires">prestataires</a>. En
          particulier :
        </p>
        <ul>
          <li>aucun nom, e-mail ni téléphone d&apos;un contact n&apos;est envoyé ;</li>
          <li>pour l&apos;assistant, votre prénom, votre rôle et le nom de votre agence accompagnent votre question ;</li>
          <li>le texte des questions et des réponses n&apos;est pas enregistré par ImmoPilot : seuls le nombre de jetons et le coût le sont ;</li>
          <li>les données ne servent pas à entraîner un modèle pour le compte d&apos;ImmoPilot.</li>
        </ul>
        <p>N&apos;écrivez pas de données personnelles de vos clients dans vos questions à l&apos;assistant.</p>
      </>
    ),
  },
  {
    id: "destinataires",
    title: "Destinataires et prestataires",
    body: (
      <>
        <p>
          Vos données sont accessibles aux seules personnes qui en ont besoin : vous, les membres de votre agence selon leur rôle, et l&apos;équipe
          d&apos;ImmoPilot pour la maintenance et l&apos;assistance. Elles ne sont ni vendues ni louées. Nous faisons appel aux prestataires suivants :
        </p>
        <SubprocessorTable which="all" />
        <p>Le service interroge aussi des services publics, qui ne sont pas des prestataires d&apos;ImmoPilot :</p>
        <PublicServices />
      </>
    ),
  },
  {
    id: "transferts",
    title: "Transferts hors de l'Union européenne",
    body: (
      <p>
        Le site et la base de données sont hébergés dans la région de Paris. Certains prestataires sont des sociétés établies hors de l&apos;Union européenne,
        notamment aux États-Unis (Vercel, Anthropic, et selon l&apos;entité contractante Supabase et Stripe), ce qui peut entraîner un transfert ou un accès depuis
        l&apos;étranger. Ces transferts ne sont réalisés qu&apos;avec les garanties prévues par le RGPD (articles 44 et suivants) : décision d&apos;adéquation, dont
        le cadre de protection des données UE-États-Unis pour les sociétés certifiées, ou clauses contractuelles types de la Commission européenne.{" "}
        <Blank>Garantie retenue pour chaque prestataire à confirmer ; copie des garanties disponible sur demande</Blank>
      </p>
    ),
  },
  {
    id: "conservation",
    title: "Durées de conservation",
    body: (
      <>
        <Table
          caption="Durées de conservation"
          head={["Données", "Durée"]}
          rows={[
            [
              "Compte utilisateur",
              <>
                Tant que le compte existe. <Blank>Durée après la fermeture du compte à fixer ; la fermeture se demande aujourd&apos;hui par e-mail</Blank>
              </>,
            ],
            [
              "Sessions de connexion (adresse IP, navigateur)",
              <>
                Valables 7 jours au plus, effacées 7 jours après leur expiration. <Blank>{CONSERVATION_RULE}</Blank>
              </>,
            ],
            [
              "Compteurs de tentatives de connexion (adresse IP)",
              <>
                Effacés après un jour sans nouvelle tentative. <Blank>{CONSERVATION_RULE}</Blank>
              </>,
            ],
            [
              "Jetons de vérification (double authentification, invitations)",
              <>
                Effacés un jour après leur expiration ; une invitation expire au bout de 7 jours. <Blank>{CONSERVATION_RULE}</Blank>
              </>,
            ],
            ["Mesure d'audience", "13 mois, puis effacement automatique."],
            ["Empreintes d'adresse IP de la page « Estimez votre bien »", "2 jours, puis effacement automatique."],
            [
              "Journal d'activité de l'agence (qui a fait quoi, quand)",
              <>
                1 an, puis effacement automatique, durée recommandée par la CNIL pour ce type de journal. <Blank>{CONSERVATION_RULE}</Blank>
              </>,
            ],
            [
              "Appels à l'IA (jetons, coût, sans le texte)",
              <Blank key="ia">Durée à fixer ; aujourd&apos;hui conservés sans limite pour le calcul des quotas et des crédits</Blank>,
            ],
            [
              "Abonnement (formule, statut, identifiant client Stripe)",
              <>
                Pendant l&apos;abonnement, puis <Blank>durée à fixer</Blank>.
              </>,
            ],
            ["Factures et pièces comptables", "10 ans (article L123-22 du Code de commerce), conservées chez Stripe."],
            [
              "Preuve de l'acceptation des CGV et du contrat de traitement",
              <>
                Pendant le contrat, puis <Blank>5 ans, durée de prescription à valider</Blank>.
              </>,
            ],
            [
              "Échanges avec l'assistance",
              <Blank key="support">Durée à fixer, par exemple 3 ans après le dernier échange</Blank>,
            ],
          ]}
        />
        <p>
          Les données que les agences enregistrent sur leurs clients sont conservées selon les règles fixées par chaque agence. Pour l&apos;y aider, le logiciel
          signale au gérant les contacts sans échange depuis 3 ans, qu&apos;il peut supprimer ou recontacter <Blank>{CONSERVATION_RULE}</Blank>. À la fin du contrat
          d&apos;une agence, ses données sont restituées puis supprimées selon le contrat de traitement des données.
        </p>
      </>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    body: (
      <p>
        Les données de chaque agence sont séparées dans la base par des règles d&apos;accès vérifiées par des tests automatiques ; les mots de passe sont conservés
        sous forme d&apos;empreinte ; la double authentification est disponible pour tous ; les connexions au site sont chiffrées (HTTPS) ; les actions importantes
        sont inscrites dans un journal. La liste complète des mesures en place, et de celles qui restent à mettre en place, figure à l&apos;annexe 2 du{" "}
        <Link href={`${L.dpa.path}#annexe-securite`}>contrat de traitement des données</Link>.
      </p>
    ),
  },
  {
    id: "droits",
    title: "Vos droits",
    body: (
      <>
        <p>Vous disposez des droits suivants sur vos données :</p>
        <ul>
          <li>accès, et copie de vos données ;</li>
          <li>
            rectification des données inexactes <Blank>modification du nom, de l&apos;e-mail et du mot de passe depuis le logiciel : à prévoir ; sur demande en attendant</Blank> ;
          </li>
          <li>effacement, dans les limites des obligations légales de conservation ;</li>
          <li>limitation du traitement ;</li>
          <li>opposition aux traitements fondés sur l&apos;intérêt légitime, pour des raisons tenant à votre situation particulière ;</li>
          <li>portabilité des données que vous nous avez fournies, pour les traitements fondés sur le contrat ;</li>
          <li>définition de directives sur le sort de vos données après votre décès (article 85 de la loi Informatique et Libertés).</li>
        </ul>
        <p>
          Pour les exercer, écrivez à <Co f="privacyEmail" />. Nous répondons dans un délai d&apos;un mois, prolongeable de deux mois pour une demande complexe (article
          12 du RGPD). Nous pouvons vous demander de justifier de votre identité en cas de doute raisonnable.
        </p>
        <p>
          Pour les données qu&apos;une agence a enregistrées sur vous en tant que client ou prospect, adressez-vous à l&apos;agence : elle est responsable de ces
          données. Le logiciel lui permet de modifier, d&apos;exporter et de supprimer la fiche d&apos;un contact, et d&apos;enregistrer le retrait d&apos;un accord de
          prospection.
        </p>
      </>
    ),
  },
  {
    id: "cnil",
    title: "Réclamation auprès de la CNIL",
    body: (
      <p>
        Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la Commission nationale de l&apos;informatique et des libertés
        (CNIL), en ligne sur <a href="https://www.cnil.fr">www.cnil.fr</a> ou par courrier : CNIL, Service des plaintes, 3 place de Fontenoy, TSA 80715, 75334
        Paris Cedex 07.
      </p>
    ),
  },
  {
    id: "decisions",
    title: "Décisions automatisées",
    body: (
      <p>
        ImmoPilot ne prend aucune décision produisant des effets juridiques à votre égard sur le seul fondement d&apos;un traitement automatisé (article 22 du
        RGPD). Les scores de correspondance entre un bien et une recherche d&apos;acquéreur, les estimations et les agents automatiques sont des aides pour les
        agents immobiliers, qui décident.
      </p>
    ),
  },
  {
    id: "modifications",
    title: "Modifications",
    body: (
      <p>
        Nous pouvons mettre à jour cette politique, notamment à l&apos;arrivée d&apos;un nouveau prestataire. La date de version figure en haut de la page ; les
        changements importants sont signalés dans le logiciel.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return <LegalPage doc="confidentialite" intro={intro} sections={sections} />;
}
