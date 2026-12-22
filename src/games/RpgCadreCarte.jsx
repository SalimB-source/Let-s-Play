import { rpgEstEffetReponse } from './rpgEffetReponse.js';
import { CARD_FRAME_COLORS, RPG_ELEMENTS, cardColors, cardRarityInfo, carteEstCadree } from './rpgCards.js';
import { estDefenseur } from './rpgDefenseur.js';
import svgCadre from './assets/cadre-le-sablier.svg?raw';
import RpgEclairActivation from './RpgEclairActivation.jsx';
import RpgSpiraleReponse from './RpgSpiraleReponse.jsx';
import { RPG_ACTIVATION_RECHARGE_TOURS, rpgActivationRechargeRestante, rpgProgressionRechargeActivation, rpgTexteRechargeActivation } from './rpgActivationRecharge.js';
import './rpg-cadre-carte.css';
import './rpg-carte-moderne.css';

// La géométrie reste celle du SVG fourni. Les couleurs sont injectées dans
// une copie autonome du dessin, jamais dans un masque de l'illustration.
const cadresParCouleurs = new Map();
function fondCadre(carte) {
  const presentes = cardColors(carte);
  const couleurs = RPG_ELEMENTS.filter((element) => presentes.includes(element));
  if (!couleurs.length) return undefined; // Le SVG doré d'origine reste le repli.
  const cle = couleurs.join('|');
  if (!cadresParCouleurs.has(cle)) {
    let dessin = svgCadre;
    if (couleurs.length === 1) {
      dessin = dessin.replaceAll('#ffd60b', CARD_FRAME_COLORS[couleurs[0]].color);
    } else {
      // Bandes diagonales nettes et continues sur toute la carte, dans l'ordre
      // canonique des éléments, indépendamment de l'ordre déclaré sur la fiche.
      const stops = couleurs.map((element, index) => {
        const color = CARD_FRAME_COLORS[element].color;
        return `<stop offset="${100 * index / couleurs.length}%" stop-color="${color}"/><stop offset="${100 * (index + 1) / couleurs.length}%" stop-color="${color}"/>`;
      }).join('');
      dessin = dessin.replace('<defs>', `<defs><linearGradient id="cadre-elements" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="179.24" y2="256.06">${stops}</linearGradient>`)
        .replaceAll('#ffd60b', 'url(#cadre-elements)');
    }
    cadresParCouleurs.set(cle, `url("data:image/svg+xml,${encodeURIComponent(dessin)}")`);
  }
  return cadresParCouleurs.get(cle);
}

/** Le liseré et le voile de lecture de la face moderne : une seule couleur par
 * élément, un dégradé franc pour les hybrides. Purement décoratif. */
function RpgFaceModerne({ carte, entite = null, complete = false }) {
  // Un Défenseur se reconnaît à la silhouette : sa carte devient un écu. L'état
  // en jeu prime sur le mot-clé imprimé, qu'il soit gagné, suspendu ou perdu.
  const ecu = ['creature', 'hero'].includes(carte.kind) && estDefenseur(entite ?? carte);
  const presentes = cardColors(carte);
  const couleurs = RPG_ELEMENTS.filter((element) => presentes.includes(element))
    .map((element) => CARD_FRAME_COLORS[element].color);
  return <span
    className="rpg-face-moderne"
    data-face={complete ? 'complete' : undefined}
    data-forme={ecu ? 'ecu' : undefined}
    data-rarete={cardRarityInfo(carte).key}
    style={couleurs.length ? {
      '--face-teinte': couleurs[0],
      '--face-teinte-2': couleurs.at(-1),
    } : undefined}
    aria-hidden="true"
  />;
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

export default function RpgCadreCarte({ carte, entite = null, afficherActivation = true, activationIndisponible = false, complete = false }) {
  if (!carte?.kind) return null;
  if (!carteEstCadree(carte)) {
    return <>
      <RpgFaceModerne carte={carte} entite={entite} complete={complete} />
      {afficherActivation && <RpgBadgeActivation carte={carte} indisponible={activationIndisponible} />}
    </>;
  }
  const backgroundImage = fondCadre(carte);
  return <>
    <span className="rpg-cadre-carte rpg-cadre-carte--sablier" style={backgroundImage ? { backgroundImage } : undefined} aria-hidden="true" />
    <RpgFaceModerne carte={carte} entite={entite} complete={complete} />
  </>;
}
