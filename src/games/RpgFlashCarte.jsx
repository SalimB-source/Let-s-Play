import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cardById, cardFrameClass, cardMotifClass } from './rpgCards.js';
import { cardArt, cardArtEntite } from './rpgCardArt.js';
import RpgCadreCarte from './RpgCadreCarte.jsx';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import { nouveauxFlashsCartes } from './rpgFlashCartes.js';
import './rpg-flash-carte.css';

export const RPG_FLASH_CARTE_DUREE = 1000;

/** Ignore l'historique au chargement et conserve toutes les étapes simultanées.
 * La session PvP reste stable lorsque les vues réseau sont clonées. */
export function useFlashCartes(duel, session, actif = true) {
  const precedent = useRef(null);
  const [file, setFile] = useState([]);
  useLayoutEffect(() => {
    const seq = Number(duel?.flashCarteSeq) || 0;
    const ancien = precedent.current;
    precedent.current = { session, seq, actif };
    if (!actif || !ancien || !ancien.actif || ancien.session !== session || seq < ancien.seq) {
      setFile((courante) => courante.length ? [] : courante);
      return;
    }
    const nouvelles = nouveauxFlashsCartes(duel, ancien.seq);
    if (nouvelles.length) setFile((courante) => [...courante, ...nouvelles]);
  });
  useEffect(() => {
    if (!file.length) return undefined;
    const id = setTimeout(() => setFile((courante) => courante.slice(1)), RPG_FLASH_CARTE_DUREE);
    return () => clearTimeout(id);
  }, [file[0]]);
  return actif && precedent.current?.session === session ? file[0] ?? null : null;
}

export function RpgFlashCarte({ evenement }) {
  const carte = cardById(evenement?.carteId);
  if (!carte) return null;
  const estSite = evenement.type === 'site';
  // Certains sites n'ont pas de peinture zéro : garder la dernière à la fin.
  const restantsArt = evenement.restants === 0 && !carte.site?.arts?.[0] ? 1 : evenement.restants;
  const art = estSite ? cardArtEntite({ carteId: carte.id, heures: { restants: restantsArt } }) : cardArt(carte);
  const titre = estSite
    ? (evenement.restants === 0 ? 'Étape finale' : evenement.restants === carte.site?.compteurs ? 'Site révélé' : 'Nouvelle étape')
    : ({ activation: 'Effet activé', reponse: 'Effet réponse', arrivee: 'Effet d’arrivée', destruction: 'Effet de mort' }[evenement.type] ?? 'Effet de créature');
  const description = estSite ? `, ${evenement.restants} heure${evenement.restants > 1 ? 's' : ''} restante${evenement.restants > 1 ? 's' : ''}` : '';
  return <div key={evenement.id} className={`rpg-flash-site${rpgAnimationsReduites() ? ' is-reduced' : ''}`} data-flash-carte={evenement.carteId} data-flash-type={evenement.type} data-site-heures={estSite ? evenement.restants : undefined} role="status" aria-live="polite" aria-label={`${carte.name} : ${titre}${description}.`}>
    <div className="rpg-flash-site__aura" aria-hidden="true" />
    <div className={`rpg-flash-site__carte ${cardFrameClass(carte)} ${cardMotifClass(carte)}`} aria-hidden="true">
      <img src={art} alt="" />
      <RpgCadreCarte carte={carte} />
      <div className="rpg-flash-site__titre"><small>{titre}</small><strong>{carte.name}</strong></div>
      <span className="rpg-flash-site__eclat" />
    </div>
  </div>;
}
