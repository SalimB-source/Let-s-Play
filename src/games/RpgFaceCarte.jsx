import RpgCadreCarte, { RpgBadgeActivation } from './RpgCadreCarte.jsx';
import RpgPvSite from './RpgPvSite.jsx';
import CardStatIcon from './RpgCardStatIcon.jsx';
import { IconesCarte } from './effetIcons.jsx';
import { ManaCost } from './RpgOr.jsx';
import RpgElementCarte from './RpgElementCarte.jsx';
import { bonusArme, carteEstArme } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import { cardArtEcrite } from './rpgCardArtEcrite.js';

const signe = (valeur) => `${Number(valeur) < 0 ? '' : '+'}${Number(valeur) || 0}`;

/** Les repères d'une carte imprimée, à poser sur son illustration dans toute
 * vignette ou carte révélée : la même face qu'en main et sur la table. La
 * vignette est décorative, le nom et les règles se lisent à côté.
 * `haute` : la carte est assez grande pour être lue, elle prend le 3:4.
 * `chrome` : le cadre chromé des aperçus, pour une mythique. */
export default function RpgFaceCarte({ carte, rechargeToursRestants, activationIndisponible = false, haute = false, chrome = false }) {
  if (!carte?.kind) return null;
  const illustration = cardArtEcrite(carte, cardArt(carte), { furie: Boolean(carte.furie) });
  const creature = carte.kind === 'creature' || carte.kind === 'hero';
  const arme = carteEstArme(carte);
  const bonus = arme ? bonusArme(carte) : null;
  return <>
    <img className="rpg-art-ecrit" src={illustration} alt="" />
    <RpgCadreCarte carte={carte} afficherActivation={false} complete haute={haute} chrome={chrome} />
    <ManaCost carte={carte} />
    <RpgElementCarte carte={carte} />
    <IconesCarte carte={carte} className="rpg-card-icones--colonne" />
    <RpgBadgeActivation carte={carte} rechargeToursRestants={rechargeToursRestants} indisponible={activationIndisponible} decoratif />
    {carte.kind === 'site' && <RpgPvSite carte={carte} />}
    {(creature || arme) && <span className="rpg-card__foot" aria-hidden="true">
      <span className="rpg-card__stat--atk">
        <CardStatIcon type="attack" attaqueCiblee={creature && carte.coupRapide} distance={creature && carte.distance} />
        <span className="rpg-stat-value">{creature ? carte.atk : signe(bonus?.atk)}</span>
      </span>
      <span className="rpg-card__pt">
        <CardStatIcon type="defense" />
        <span className="rpg-stat-value">{creature ? carte.def : signe(bonus?.def)}</span>
      </span>
    </span>}
  </>;
}
