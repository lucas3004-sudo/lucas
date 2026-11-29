/**
 * Contrat de traitement des données personnelles (RGPD, article 28) — projet à faire relire par un
 * avocat (D-077). L'annexe 2 ne liste que des mesures de sécurité réellement en place dans le code
 * au 28 novembre 2026 ; celles qui restent à faire sont listées à part, comme telles.
 */
import { LEGAL_DOCUMENTS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { Blank, Co, PublicServices, SubprocessorTable, Table } from "../_legal/blocks";
import { LegalPage, type LegalSection } from "../_legal/legal-page";

export const metadata: Metadata = {
  title: "Contrat de traitement des données",
  description: "Contrat de sous-traitance (RGPD, article 28) entre l'agence et ImmoPilot pour les données de ses clients et prospects.",
};

const L = LEGAL_DOCUMENTS;

const intro = (
  <>
    <p>
      Le présent contrat est conclu entre l&apos;agence qui utilise le logiciel ImmoPilot (le « Client »), représentée par son gérant, et <Co f="name" /> (le
      « Sous-traitant » ou l&apos;« Éditeur »). Il fait partie du contrat d&apos;abonnement régi par les <Link href={L.cgv.path}>conditions générales de vente</Link>{" "}
      et répond à l&apos;article 28 du règlement (UE) 2016/679 (« RGPD »).
    </p>
    <p>
      Le gérant l&apos;accepte au nom du Client en cochant la case prévue à la création de l&apos;espace de l&apos;agence, ou depuis « Paramètres » pour une agence
      créée auparavant. Le Service enregistre la version acceptée, l&apos;identité du gérant, la date et l&apos;heure.
    </p>
  </>
);

const sections: LegalSection[] = [
  {
    id: "objet",
    title: "Objet",
    body: (
      <p>
        Le contrat fixe les conditions dans lesquelles le Sous-traitant traite, pour le compte du Client, les données personnelles que le Client enregistre dans le
        logiciel ImmoPilot (le « Service ») au sujet de ses clients, prospects et collaborateurs. Le Client est <strong>responsable de traitement</strong> ; le
        Sous-traitant traite ces données uniquement pour fournir le Service. Les traitements dont l&apos;Éditeur est lui-même responsable (comptes des utilisateurs,
        facturation, sécurité, mesure d&apos;audience) relèvent de la <Link href={L.confidentialite.path}>politique de confidentialité</Link>.
      </p>
    ),
  },
  {
    id: "description",
    title: "Description du traitement",
    body: (
      <p>
        L&apos;objet, la durée, la nature et les finalités du traitement, les catégories de données personnelles et les catégories de personnes concernées sont
        décrits à l&apos;<a href="#annexe-description">annexe 1</a>.
      </p>
    ),
  },
  {
    id: "instructions",
    title: "Instructions du Client",
    body: (
      <>
        <p>Le Sous-traitant traite les données uniquement sur instruction documentée du Client. Constituent ces instructions :</p>
        <ul>
          <li>le présent contrat et les CGV ;</li>
          <li>
            l&apos;utilisation et les réglages du Service par le Client et ses utilisateurs (saisie, import, visibilité privée ou partagée, rôles, ouverture de la
            page « Estimez votre bien », activation des agents, usage des fonctions d&apos;IA, export, suppression) ;
          </li>
          <li>toute instruction écrite complémentaire du gérant, acceptée par le Sous-traitant.</li>
        </ul>
        <p>Le Sous-traitant :</p>
        <ul>
          <li>n&apos;utilise pas les données pour son propre compte ni pour un autre client ;</li>
          <li>
            n&apos;utilise pas les données d&apos;une agence pour améliorer le Service des autres agences ni pour entraîner un modèle d&apos;intelligence
            artificielle ; il ne tire de l&apos;ensemble des agences que des totaux (nombre de biens, de contacts, de tâches…), sans lire leur contenu ;
          </li>
          <li>
            informe immédiatement le Client s&apos;il estime qu&apos;une instruction constitue une violation du RGPD ou d&apos;une autre règle de protection des
            données ;
          </li>
          <li>
            ne communique les données à un tiers que sur instruction du Client ou si le droit de l&apos;Union ou d&apos;un État membre l&apos;y oblige ; dans ce cas,
            il en informe le Client au préalable, sauf interdiction légale.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "obligations-client",
    title: "Obligations du Client",
    body: (
      <>
        <p>Le Client, en tant que responsable de traitement :</p>
        <ul>
          <li>
            s&apos;assure que les données sont collectées loyalement et licitement, avec une base légale, et que les personnes sont informées, y compris par la page
            « Estimez votre bien » qu&apos;il publie <Blank>texte d&apos;information de cette page à valider par l&apos;avocat</Blank> ;
          </li>
          <li>
            recueille et tient à jour les accords de prospection (téléphone, e-mail, SMS) et respecte les oppositions ;
          </li>
          <li>fixe et applique les durées de conservation de ses données, avec l&apos;aide des signalements du Service ;</li>
          <li>
            ne saisit pas de données sensibles (article 9 du RGPD) ni relatives à des infractions (article 10) dans les notes et champs libres, et n&apos;inscrit pas
            de données personnelles de ses clients dans les questions posées à l&apos;assistant IA ;
          </li>
          <li>
            attribue à ses utilisateurs des comptes personnels et des rôles adaptés, retire l&apos;accès de ceux qui quittent l&apos;agence et les informe de leurs
            obligations de confidentialité ;
          </li>
          <li>tient son propre registre des activités de traitement et, si nécessaire, réalise les analyses d&apos;impact.</li>
        </ul>
      </>
    ),
  },
  {
    id: "confidentialite",
    title: "Confidentialité",
    body: (
      <>
        <p>
          Le Sous-traitant garantit que les personnes autorisées à traiter les données s&apos;engagent à les garder confidentielles ou sont soumises à une obligation
          légale de confidentialité.
        </p>
        <p>
          Dans le Service, les données d&apos;une agence ne sont visibles que de ses utilisateurs, selon leur rôle. Le rôle technique propriétaire de la base ne lit
          pas les données des agences. L&apos;accès d&apos;administration de l&apos;hébergeur de la base, réservé à <Blank>personnes habilitées de l&apos;Éditeur à préciser</Blank>,
          n&apos;est utilisé que pour la maintenance, l&apos;assistance demandée par le Client ou une obligation légale.
        </p>
      </>
    ),
  },
  {
    id: "securite",
    title: "Sécurité",
    body: (
      <p>
        Le Sous-traitant met en œuvre les mesures techniques et organisationnelles décrites à l&apos;<a href="#annexe-securite">annexe 2</a> pour garantir un niveau de
        sécurité adapté au risque (article 32 du RGPD). Il peut les faire évoluer sans diminuer le niveau de protection, et met à jour l&apos;annexe en conséquence.
      </p>
    ),
  },
  {
    id: "sous-traitants",
    title: "Sous-traitants ultérieurs",
    body: (
      <>
        <p>
          Le Client autorise de manière générale le Sous-traitant à recourir aux sous-traitants ultérieurs listés à l&apos;<a href="#annexe-sous-traitants">annexe 3</a>.
        </p>
        <ul>
          <li>
            Le Sous-traitant informe le Client de tout ajout ou remplacement prévu au moins <Blank>30 jours</Blank> à l&apos;avance, par un message dans le Service
            et par la mise à jour de l&apos;annexe 3. Le Client peut s&apos;y opposer pour un motif légitime lié à la protection des données ; à défaut d&apos;accord,
            il peut résilier son abonnement avant la prise d&apos;effet du changement.
          </li>
          <li>
            Le Sous-traitant impose à chaque sous-traitant ultérieur, par contrat, les mêmes obligations de protection des données, notamment des garanties
            suffisantes de sécurité. Il reste pleinement responsable envers le Client de leur exécution.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "transferts",
    title: "Transferts hors de l'Union européenne",
    body: (
      <p>
        Les données sont hébergées dans la région de Paris. Un transfert ou un accès depuis un pays tiers n&apos;est possible qu&apos;auprès des sous-traitants
        ultérieurs de l&apos;annexe 3 et seulement avec l&apos;une des garanties des articles 44 et suivants du RGPD (décision d&apos;adéquation, dont le cadre de
        protection des données UE-États-Unis, ou clauses contractuelles types). <Blank>Garantie retenue pour chaque prestataire et analyse d&apos;impact des transferts à documenter</Blank>
      </p>
    ),
  },
  {
    id: "assistance",
    title: "Assistance au Client",
    body: (
      <>
        <h3>Droits des personnes</h3>
        <p>Le Service permet au Client de répondre lui-même aux demandes des personnes :</p>
        <ul>
          <li>accès et portabilité : export de toutes les données d&apos;un contact ;</li>
          <li>rectification : modification de la fiche du contact, de ses recherches et des biens ;</li>
          <li>effacement : suppression de la fiche d&apos;un contact par le gérant ou un manager ;</li>
          <li>opposition à la prospection : enregistrement du retrait de l&apos;accord, par canal.</li>
        </ul>
        <p>
          Si une personne s&apos;adresse directement au Sous-traitant, celui-ci transmet sa demande au Client sans délai et n&apos;y répond pas lui-même, sauf
          instruction du Client.
        </p>
        <h3>Autres obligations</h3>
        <p>
          Le Sous-traitant aide le Client, dans la mesure de ses moyens et des informations dont il dispose, à garantir la sécurité du traitement, à notifier une
          violation, à réaliser une analyse d&apos;impact et, le cas échéant, à consulter la CNIL (articles 32 à 36 du RGPD).{" "}
          <Blank>Coût éventuel de l&apos;assistance au-delà des outils du Service à préciser</Blank>
        </p>
      </>
    ),
  },
  {
    id: "violation",
    title: "Violation de données",
    body: (
      <>
        <p>
          Le Sous-traitant notifie au Client toute violation de données personnelles dans les meilleurs délais, et au plus tard <Blank>48 heures</Blank> après en
          avoir pris connaissance, par e-mail au gérant <Blank>et par un message dans le Service</Blank>. La notification indique, dans la mesure du possible :
        </p>
        <ul>
          <li>la nature de la violation, les catégories et le nombre approximatif de personnes et d&apos;enregistrements concernés ;</li>
          <li>le nom et les coordonnées d&apos;un contact chez le Sous-traitant ;</li>
          <li>les conséquences probables de la violation ;</li>
          <li>les mesures prises ou proposées pour y remédier et en limiter les effets.</li>
        </ul>
        <p>
          Les informations qui ne sont pas encore connues sont transmises dès que possible. Il appartient au Client, responsable de traitement, de notifier la
          violation à la CNIL dans les 72 heures et, si nécessaire, d&apos;en informer les personnes (articles 33 et 34 du RGPD). Le Sous-traitant documente toute
          violation et l&apos;aide à le faire.
        </p>
      </>
    ),
  },
  {
    id: "duree-fin",
    title: "Durée et fin du contrat",
    body: (
      <>
        <p>
          Le contrat s&apos;applique pendant toute la durée d&apos;utilisation du Service par le Client, essai gratuit compris, puis pendant la période de
          restitution et de suppression ci-dessous.
        </p>
        <ol>
          <li>
            <strong>Restitution.</strong> Jusqu&apos;à la fin de l&apos;abonnement, et pendant la suspension de l&apos;accès qui suit, le gérant exporte les données
            depuis le Service : un fichier CSV par type de données (contacts, biens, recherches d&apos;acquéreurs, accords de contact, tâches, rendez-vous, affaires,
            comptes rendus de visite) et les annonces au format des portails. L&apos;export complet exige la double authentification ; à défaut, le gérant demande
            l&apos;export à <Co f="email" />. Les photos ne sont pas encore incluses dans l&apos;export <Blank>à compléter</Blank>.
          </li>
          <li>
            <strong>Suppression.</strong> Passé un délai de <Blank>durée à fixer, par exemple 3 mois après la fin de l&apos;essai ou de l&apos;abonnement</Blank>, le
            Sous-traitant supprime les données du Client, y compris de ses sauvegardes <Blank>délai d&apos;effacement des sauvegardes à préciser selon l&apos;offre de l&apos;hébergeur</Blank>
            , sauf obligation légale de conservation. Le Client peut demander une suppression anticipée. Le Sous-traitant confirme la suppression par écrit sur
            demande. <Blank>Cette suppression n&apos;est pas encore automatisée : elle est réalisée sur demande en attendant</Blank>
          </li>
        </ol>
      </>
    ),
  },
  {
    id: "audits",
    title: "Documentation et audits",
    body: (
      <>
        <p>
          Le Sous-traitant met à la disposition du Client les informations nécessaires pour démontrer le respect de ses obligations : le présent contrat et ses
          annexes, la liste des sous-traitants ultérieurs et leurs engagements, et, sur demande, une synthèse de ses audits de sécurité.
        </p>
        <p>
          Le Client peut faire réaliser un audit, par lui-même ou par un auditeur indépendant tenu au secret et non concurrent de l&apos;Éditeur, au plus{" "}
          <Blank>une fois par an</Blank>, moyennant un préavis de <Blank>30 jours</Blank>, à ses frais, sans perturber le Service ni accéder aux données des autres
          agences. Un audit supplémentaire est possible après une violation de données concernant le Client.
        </p>
        <p>
          Le Sous-traitant tient un registre des catégories d&apos;activités de traitement effectuées pour le compte de ses clients (article 30.2 du RGPD){" "}
          <Blank>registre à établir</Blank>.
        </p>
      </>
    ),
  },
  {
    id: "dispositions",
    title: "Responsabilité, modification et droit applicable",
    body: (
      <p>
        Chaque partie répond des manquements qui lui sont imputables, dans les conditions des CGV et de l&apos;article 82 du RGPD. Le contrat peut être modifié dans
        les conditions des CGV ; une nouvelle version est soumise à l&apos;acceptation du gérant dans le Service. Il est soumis au droit français ; les litiges sont
        réglés comme prévu par les CGV.
      </p>
    ),
  },
  {
    id: "annexe-description",
    annex: true,
    title: "Annexe 1 : description du traitement",
    body: (
      <Table
        caption="Description du traitement réalisé pour le Client"
        head={["Élément", "Description"]}
        rows={[
          ["Objet", "Fourniture du logiciel de gestion d'agence immobilière ImmoPilot, en ligne."],
          ["Durée", "Durée d'utilisation du Service, essai compris, puis période de restitution et de suppression (article « Durée et fin du contrat »)."],
          [
            "Nature des opérations",
            "Collecte (saisie, import de fichiers CSV et Poliris, page « Estimez votre bien »), enregistrement, organisation, conservation, consultation, rapprochement entre recherches d'acquéreurs et biens, modification, export, communication aux utilisateurs de l'agence selon leur rôle, transmission aux sous-traitants ultérieurs, effacement.",
          ],
          [
            "Finalités",
            <ul key="f">
              <li>gestion des clients et prospects de l&apos;agence (vendeurs, acquéreurs, investisseurs, bailleurs, locataires) ;</li>
              <li>gestion des biens, des mandats, des annonces et de leur diffusion ;</li>
              <li>rapprochement des biens et des recherches d&apos;acquéreurs, alertes aux négociateurs ;</li>
              <li>prospection de vendeurs, dont la page « Estimez votre bien », dans le respect des accords enregistrés ;</li>
              <li>organisation des rendez-vous et des visites, comptes rendus pour le vendeur ;</li>
              <li>suivi des affaires jusqu&apos;à l&apos;acte ;</li>
              <li>pilotage de l&apos;activité par le gérant, journal d&apos;activité ;</li>
              <li>agents automatiques et, si l&apos;agence les utilise, aide à la rédaction et à l&apos;analyse par l&apos;IA.</li>
            </ul>,
          ],
          [
            "Personnes concernées",
            <ul key="p">
              <li>clients et prospects de l&apos;agence : vendeurs, acquéreurs, investisseurs, bailleurs, locataires, autres contacts ;</li>
              <li>propriétaires qui utilisent la page « Estimez votre bien » de l&apos;agence ;</li>
              <li>personnes qui visitent un bien ;</li>
              <li>utilisateurs de l&apos;agence, pour les données d&apos;activité (auteur et date des actions, tâches, rendez-vous, pilotage).</li>
            </ul>,
          ],
          [
            "Catégories de données",
            <ul key="d">
              <li>identité (nom, prénom) et coordonnées (e-mail, téléphone) ;</li>
              <li>rôle du contact, origine du contact, notes libres (5 000 caractères au plus) ;</li>
              <li>accords de prospection : canal, date, preuve, expiration, retrait ;</li>
              <li>recherches d&apos;acquéreurs : type de bien, budget, surface, pièces, communes, équipements ;</li>
              <li>
                biens : adresse et position, caractéristiques, prix, classe énergie, mandat, honoraires, photos, liens d&apos;annonce, historique, notes ;
              </li>
              <li>rendez-vous et visites : date, lieu, participants, intérêt exprimé, avis sur le prix, compte rendu ;</li>
              <li>affaires : étapes, prix, honoraires, dates (offre, compromis, prêt, acte), notaire, pièces ;</li>
              <li>tâches et journal d&apos;activité (auteur, action, date) ;</li>
              <li>
                demandes de la page « Estimez votre bien » : adresse et caractéristiques du bien, coordonnées, accords de contact ; empreinte de l&apos;adresse IP
                de l&apos;expéditeur effacée au bout de 2 jours.
              </li>
            </ul>,
          ],
          ["Données sensibles", "Aucune n'est demandée. Le Client s'engage à ne pas en saisir (article « Obligations du Client »)."],
          [
            "Durées",
            <>
              Fixées par le Client. Le Service efface automatiquement le journal d&apos;activité au bout d&apos;un an et signale au gérant, dans « Qualité des
              données », les contacts sans échange depuis 3 ans, sans jamais les effacer d&apos;office : le Client décide.
            </>,
          ],
          ["Lieu", "Hébergement dans la région de Paris (France) ; accès et transferts selon l'annexe 3."],
        ]}
      />
    ),
  },
  {
    id: "annexe-securite",
    annex: true,
    title: "Annexe 2 : mesures de sécurité",
    body: (
      <>
        <p>Mesures en place au 28 novembre 2026, vérifiées dans le code du Service et par ses tests automatiques.</p>
        <h3>Séparation des agences et droits d&apos;accès</h3>
        <ul>
          <li>
            Règles d&apos;accès par ligne de la base (« RLS ») activées et forcées sur toutes les tables des agences : une agence ne peut ni lire, ni modifier, ni
            supprimer les données d&apos;une autre. Le rôle de l&apos;utilisateur est lu par la base à partir de son adhésion, pour chaque transaction.
          </li>
          <li>
            Tests automatiques à chaque modification du code : plus de 70 tests de la base, avec des cas de refus et des contrôles positifs, et un contrôle
            qu&apos;aucune table d&apos;agence n&apos;échappe à ces règles.
          </li>
          <li>
            Moindre privilège : le site se connecte avec un rôle sans droit d&apos;administration, qui ne contourne pas les règles d&apos;accès et ne voit pas les
            tables d&apos;authentification (mots de passe, sessions, secrets de double authentification).
          </li>
          <li>
            Cinq rôles dans l&apos;agence, contacts et biens privés ou partagés ; gestion de l&apos;équipe réservée au gérant et aux managers.
          </li>
          <li>Export complet des données réservé au gérant ayant activé la double authentification ; chaque export est journalisé.</li>
        </ul>
        <h3>Authentification</h3>
        <ul>
          <li>Mots de passe de 12 caractères au minimum, conservés sous forme d&apos;empreinte (algorithme scrypt), jamais en clair.</li>
          <li>
            Limitation des tentatives par adresse IP : 10 connexions et 10 codes de double authentification par minute, 5 créations de compte par minute.
          </li>
          <li>
            Double authentification par application (TOTP) avec codes de secours, disponible pour tous, rappelée au gérant et aux managers ; secret chiffré en base.
          </li>
          <li>Sessions de 7 jours au plus ; cookies inaccessibles aux scripts de la page et réservés aux connexions sécurisées en production.</li>
        </ul>
        <h3>Traçabilité</h3>
        <ul>
          <li>
            Journal d&apos;activité de chaque agence, en ajout seul : le site ne peut ni modifier ni effacer une entrée, même pour le gérant, ni l&apos;antidater.
          </li>
          <li>Historique de chaque bien tenu par la base elle-même ; preuves d&apos;acceptation des textes non modifiables.</li>
          <li>Appels à l&apos;IA enregistrés (jetons, coût) sans leur contenu.</li>
        </ul>
        <h3>Protection du site</h3>
        <ul>
          <li>Connexions chiffrées (HTTPS) imposées en production.</li>
          <li>
            Politique de sécurité du contenu stricte, avec un code unique par page, qui bloque les scripts injectés ; affichage dans le cadre d&apos;un autre site
            interdit ; caméra, micro et position désactivés.
          </li>
          <li>
            Toutes les actions du serveur exigent une connexion, sauf la déconnexion et l&apos;envoi public de la page « Estimez votre bien », limité à 3 envois par
            heure par connexion et 50 par jour par agence, avec un champ piège et un délai minimal.
          </li>
          <li>
            Le serveur n&apos;appelle que des services fixes (données publiques, Stripe, Anthropic) ; aucune adresse saisie par un utilisateur n&apos;est appelée.
          </li>
          <li>Événements de paiement acceptés seulement avec une signature Stripe valide ; numéros de carte jamais reçus par l&apos;Éditeur.</li>
        </ul>
        <h3>Fichiers</h3>
        <ul>
          <li>
            Photos : format réel revérifié (JPEG ou PNG), métadonnées retirées, dont la position GPS, taille et nombre limités.
          </li>
          <li>Import d&apos;archives : seul le fichier des annonces est lu, taille limitée.</li>
        </ul>
        <h3>Minimisation</h3>
        <ul>
          <li>
            Aucune coordonnée de contact (nom, e-mail, téléphone) n&apos;est envoyée à l&apos;IA ; les agents n&apos;envoient que la ville et le code postal d&apos;un
            bien.
          </li>
          <li>Adresses IP jamais enregistrées par la mesure d&apos;audience ; empreintes d&apos;IP de la page d&apos;estimation effacées au bout de 2 jours.</li>
          <li>
            Effacement automatique, une fois par jour, des entrées du journal d&apos;activité de plus d&apos;un an, des sessions expirées depuis plus de 7 jours et
            des jetons et compteurs de tentatives expirés.
          </li>
          <li>Aucune donnée d&apos;une agence ne sert aux autres agences ni à entraîner un modèle.</li>
        </ul>
        <h3>Exploitation</h3>
        <ul>
          <li>Clés et secrets hors du code, dans les réglages de l&apos;hébergeur.</li>
          <li>Audit de sécurité complet le 28 novembre 2026, avec contrôle des failles connues des bibliothèques (aucune restante ce jour-là).</li>
          <li>Le site refuse de fonctionner sur une base qui n&apos;est pas à jour.</li>
          <li>Site et base hébergés dans la région de Paris.</li>
        </ul>
        <h3>Mesures prévues, pas encore en place</h3>
        <p>Ces mesures ne sont pas encore effectives. Elles seront réalisées avant l&apos;accueil d&apos;agences réelles :</p>
        <ul>
          <li>vérification de l&apos;adresse e-mail à l&apos;inscription et réinitialisation du mot de passe par e-mail ;</li>
          <li>double authentification obligatoire pour le gérant et les managers ;</li>
          <li>chiffrement imposé de la connexion entre le site et la base de données <Blank>à vérifier dans la configuration de l&apos;hébergeur de la base</Blank> ;</li>
          <li>rôle de base de données séparé pour les événements de paiement ;</li>
          <li>stockage des photos hors de la base de données ;</li>
          <li>suppression automatique des données à la fin du contrat ;</li>
          <li>contrôle automatique et régulier des failles connues des bibliothèques ;</li>
          <li>
            sauvegardes et chiffrement des données au repos <Blank>à décrire selon l&apos;offre et la documentation de l&apos;hébergeur de la base</Blank>.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "annexe-sous-traitants",
    annex: true,
    title: "Annexe 3 : sous-traitants ultérieurs",
    body: (
      <>
        <SubprocessorTable which="agency" />
        <p>
          Stripe, prestataire de paiement, ne reçoit aucune donnée des clients de l&apos;agence : il n&apos;est pas un sous-traitant ultérieur au titre du présent
          contrat (voir la <Link href={L.confidentialite.path}>politique de confidentialité</Link>).
        </p>
        <p>Services publics interrogés pour le compte du Client, qui ne sont pas des sous-traitants :</p>
        <PublicServices />
      </>
    ),
  },
];

export default function DataProcessingAgreementPage() {
  return <LegalPage doc="dpa" intro={intro} sections={sections} />;
}
