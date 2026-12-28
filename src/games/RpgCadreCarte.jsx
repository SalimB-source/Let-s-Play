import { rpgEstEffetReponse } from './rpgEffetReponse.js';
import { installerZoomTexte } from './rpgZoomTexte.js';
import { cadreChrome, cadresSablier, corpsNom, corpsTexte, couleursSablier } from './rpgCadreSablier.js';
import { cardRarityInfo, carteEstArme } from './rpgCards.js';
import { RPG_STRUCTURE_NIVEAU_BRILLANT } from './rpgCadreStructure.js';
import { rpgNiveauStructure } from './rpgStructuresNiveaux.js';
import { estDefenseur } from './rpgDefenseur.js';
import RpgEclairActivation from './RpgEclairActivation.jsx';
import RpgSpiraleReponse from './RpgSpiraleReponse.jsx';
import { RpgChevronsEvolution, RpgCraneMort, RpgFlecheArrivee } from './RpgIconesEffetPassif.jsx';
import { rpgEffetPassifMontre } from './rpgEffetPassif.js';
import { RPG_ACTIVATION_RECHARGE_TOURS, rpgActivationRechargeRestante, rpgProgressionRechargeActivation, rpgTexteRechargeActivation } from './rpgActivationRecharge.js';
import { nomSurCarte, texteSurCarte, typeSurCarte } from './rpgTexteCarte.js';
import './rpg-cadre-carte.css';
import './rpg-carte-moderne.css';
import './rpg-cadrage-illustrations.css';

installerZoomTexte();

/** L'icône devant le titre d'un effet : la même que sur la table, si elle y existe. */
const ICONES_TITRE = { Arrivée: RpgFlecheArrivee, Pose: RpgFlecheArrivee, Mort: RpgCraneMort, Évolue: RpgChevronsEvolution, Activé: RpgEclairActivation, Réponse: RpgSpiraleReponse };

/** Une ligne de l'encadré. Un effet qui a son icône s'écarte des autres lignes. */
function LigneEffet({ titre, texte }) {
  const Icone = ICONES_TITRE[titre];
  return <span className={Icone && 'rpg-face-moderne__effet'}>{titre && <b>{Icone && <Icone />}{titre} : </b>}{texte}</span>;
}

/** La face « Sablier ». `complete` marque une vignette autonome et `table` une
 * carte posée, à l'étal ou en main : la silhouette encadre alors l'illustration
 * entière, sans texte.
 * Une carte écrite est en 3:4. Les cartes de table et les petites vignettes
 * restent en 4:5 ; `haute` donne le 3:4 à une vignette assez grande pour être lue.
 * Sous la taille d'une vignette, la feuille de style prend aussi ce dessin.
 * `chrome` marque la grande carte d'une preview et les cartes du plateau : le
 * cadre d'une créature mythique y est chromé, avec un reflet qui passe. Celui
 * d'une Structure en jeu aussi, dès le niveau où elle brille. */
function RpgFaceModerne({ carte, entite = null, complete = false, table = false, chrome = false, haute = !table && !complete, afficherType = true }) {
  // Un Défenseur se reconnaît à la silhouette : sa carte devient un écu. L'état
  // en jeu prime sur le mot-clé imprimé, qu'il soit gagné, suspendu ou perdu.
  const creature = ['creature', 'hero'].includes(carte.kind);
  const ecu = creature && estDefenseur(entite ?? carte);
  const famille = creature ? 'creature' : carteEstArme(carte) ? 'arme' : carte.kind === 'site' ? 'site' : undefined;
  const stats = Boolean(famille);
  const [teinte, teinte2] = couleursSablier(carte);
  const cadres = cadresSablier(carte, { ecu });
  const rarete = cardRarityInfo(carte).key;
  const brille = creature ? rarete === 'mythique' : Boolean(entite && rpgNiveauStructure(entite) >= RPG_STRUCTURE_NIVEAU_BRILLANT);
  const chromes = chrome && brille ? cadreChrome(carte, { ecu }) : null;
  const texte = table ? null : texteSurCarte(carte);
  const nom = table ? '' : nomSurCarte(carte);
  const reponse = rpgEstEffetReponse(carte);
  return <span
    className="rpg-face-moderne"
    data-face={complete ? 'complete' : undefined}
    data-cadre={table ? 'table' : 'carte'}
    data-format={haute ? 'haut' : undefined}
    data-forme={ecu ? 'ecu' : undefined}
    data-stats={famille}
    data-rarete={rarete}
    data-chrome={chromes ? 'true' : undefined}
    style={{
      '--face-teinte': teinte,
      '--face-teinte-2': teinte2,
      '--cadre-carte': table ? undefined : chromes?.carte ?? (haute ? cadres.haute : cadres.carte),
      '--cadre-zone': table ? chromes?.zoneTable : chromes?.zone,
      '--cadre-table': (chromes ?? cadres).table,
      '--corps-nom': table ? undefined : `${corpsNom(nom).toFixed(2)}cqw`,
      '--corps-texte': table ? undefined : `${corpsTexte(texte, { ecu, stats }).toFixed(1)}cqw`,
    }}
    aria-hidden="true"
  >{chromes && <span className="rpg-face-moderne__reflet" />}{!table && <span className="rpg-face-moderne__lettres">
    <span className="rpg-face-moderne__nom">{nom}</span>
    <span className="rpg-face-moderne__texte">
      {texte.motsCles && <span><b>{texte.motsCles}</b></span>}
      {texte.regles.map(({ titre, texte: regle }) => <LigneEffet key={`${titre}-${regle}`} titre={titre} texte={regle} />)}
      {texte.activation && <LigneEffet titre={reponse ? 'Réponse' : 'Activé'} texte={texte.activation.texte} />}
    </span>
    {afficherType && <span className="rpg-face-moderne__type">{typeSurCarte(carte)}</span>}
  </span>}</span>;
}

/** Le badge reste indépendant du cadre. */
export function RpgBadgeActivation({ carte, entite, rechargeToursRestants, className = '', decoratif = false, indisponible = false }) {
  if (!carte?.activation || carte.activation.niveauMinimum > (carte.niveauEvolution ?? 1)) return null;
  const reponse = rpgEstEffetReponse(carte);
  const restants = Number.isFinite(rechargeToursRestants)
    ? Math.max(0, Math.min(RPG_ACTIVATION_RECHARGE_TOURS, Math.trunc(rechargeToursRestants)))
    : rpgActivationRechargeRestante(entite);
  const enRecharge = restants > 0;
  const recharge = rpgTexteRechargeActivation(restants);
  const progression = rpgProgressionRechargeActivation({ activationRechargeToursRestants: restants });
  const indisponibleActif = indisponible || enRecharge;
  const description = enRecharge ? recharge : indisponibleActif ? 'Disponible au prochain tour de son camp.' : carte.activation.nom;
  const icone = reponse ? <RpgSpiraleReponse /> : <RpgEclairActivation />;
  return <span
    className={`rpg-card__effet-badge${reponse ? ' rpg-card__effet-badge--reponse' : ''}${indisponibleActif ? ' is-indisponible' : ''}${enRecharge ? ' is-recharge' : ''}${className ? ` ${className}` : ''}`}
    title={indisponibleActif ? `${carte.activation.nom} — ${description}` : carte.activation.nom}
    role={decoratif ? undefined : 'img'}
    aria-hidden={decoratif || undefined}
    aria-label={decoratif ? undefined : `${reponse ? 'Effet-réponse' : 'Effet activé'} : ${carte.activation.nom}${indisponibleActif ? `, ${description}` : ''}`}
    style={enRecharge ? {
      '--rpg-activation-recharge': progression,
      '--rpg-activation-recharge-restant': `${((1 - progression) * 100).toFixed(2)}%`,
    } : undefined}
    data-recharge-restante={enRecharge ? restants : undefined}
  >{enRecharge ? <>
    <span className="rpg-card__effet-badge-base">{icone}</span>
    <span className="rpg-card__effet-badge-remplissage" aria-hidden="true">{icone}</span>
  </> : icone}</span>;
}

/** Le crâne d'un effet de mort ou la flèche d'un effet d'arrivée, à la place de
 * l'éclair d'une créature qui n'a pas d'effet activé. */
export function RpgBadgeEffetPassif({ carte, entite, className = '' }) {
  const effet = rpgEffetPassifMontre(carte, entite);
  if (!effet) return null;
  return <span
    className={`rpg-card__effet-badge rpg-card__effet-badge--${effet}${className ? ` ${className}` : ''}`}
    title={effet === 'mort' ? 'Effet de mort' : 'Effet d’arrivée en jeu'}
    aria-hidden="true"
  >{effet === 'mort' ? <RpgCraneMort /> : <RpgFlecheArrivee />}</span>;
}

export default function RpgCadreCarte({ carte, entite = null, afficherActivation = true, activationIndisponible = false, complete = false, table = false, chrome = false, haute, afficherType = true }) {
  if (!carte?.kind) return null;
  return <>
    <RpgFaceModerne carte={carte} entite={entite} complete={complete} table={table} chrome={chrome} haute={haute} afficherType={afficherType} />
    {afficherActivation && <RpgBadgeActivation carte={carte} indisponible={activationIndisponible} />}
  </>;
}
