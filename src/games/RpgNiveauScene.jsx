/**
 * La montée de niveau du joueur : son médaillon tremble, éclate, le nouveau
 * chiffre frappe, puis les récompenses du niveau sortent une à une.
 *
 * Présentation seulement : le niveau est déjà acquis et le paquet déjà rangé.
 * Le paquet attend dessous (`MonteeDeNiveau`) et s'ouvre quand on continue.
 * Un toucher pendant la scène la mène à sa fin ; le bouton est là tout de suite.
 */
import { useEffect, useRef, useState } from 'react';
import { avatarDeProfil, vignetteAvatar } from './rpgAvatars.js';
import { dureeAnimation } from './rpgAnimations.js';
import { ALTERNATIVES_DE_L_ECHELLE, illustrationAlternativeUrl } from './rpgCardArtAlternatives.js';
import { glypheEmbleme, rangDeNiveau } from './rpgProfil.js';
import { cadreDeProfil, gainsDuNiveau } from './rpgProfilGains.js';
import RpgBoosterEclats from './RpgBoosterEclats.jsx';
import './rpg-niveau-scene.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';
const RUPTURE = 950;
const FIN = 2300;
const SORTES = Object.freeze({ rang: 'Nouveau rang', cadre: 'Nouveau cadre', titre: 'Nouveau titre' });
const majuscule = (texte) => texte.charAt(0).toUpperCase() + texte.slice(1);

/** Ce que rapportent les niveaux franchis, les jalons d'abord, les paquets réunis. */
export function recompensesDeMontee({ vers, niveaux = 1, dus = 0 }) {
  const gagnes = Array.from({ length: Math.max(1, niveaux) }, (_, i) => vers - i).filter((n) => n > 1).reverse();
  const gains = gagnes.flatMap((n) => gainsDuNiveau(n));
  const jalons = gains.filter((gain) => SORTES[gain.sorte])
    .map((gain) => ({ cle: `${gain.sorte}-${gain.id}`, sorte: SORTES[gain.sorte], nom: majuscule(gain.nom), glyphe: gain.glyphe ?? '◆' }));
  const images = ALTERNATIVES_DE_L_ECHELLE.filter((entree) => gagnes.includes(entree.niveau))
    .map((entree) => ({ cle: `alt-${entree.carteId}`, sorte: 'Nouvelle illustration', nom: entree.nom, image: illustrationAlternativeUrl(entree) }));
  const paquets = Math.max(1, niveaux);
  return [...images, ...jalons, {
    cle: 'paquet', sorte: dus > 0 ? 'Vous attend au Souk' : 'À ouvrir',
    nom: `${paquets} paquet${paquets > 1 ? 's' : ''} de cartes`, image: `${BASE_URL}dos-de-carte.jpg`,
  }];
}

export default function RpgNiveauScene({ montee, profil, onSuite, onPlaySfx }) {
  const [phase, setPhase] = useState('charge');
  const eclatsRef = useRef(null), medaillonRef = useRef(null), suiteRef = useRef(null), sonRef = useRef(onPlaySfx);
  sonRef.current = onPlaySfx;
  const avant = Math.max(1, montee.vers - Math.max(1, montee.niveaux));
  const avatar = avatarDeProfil(profil);
  const { rang } = rangDeNiveau(montee.vers);
  const recompenses = recompensesDeMontee(montee);
  useEffect(() => {
    suiteRef.current?.focus({ preventScroll: true });
    sonRef.current?.('montee_niveau_joueur');
    eclatsRef.current?.emettre('charge', medaillonRef.current);
    const rompre = setTimeout(() => setPhase((p) => p === 'charge' ? 'rompu' : p), dureeAnimation(RUPTURE));
    const finir = setTimeout(() => setPhase('fini'), dureeAnimation(FIN));
    return () => { clearTimeout(rompre); clearTimeout(finir); };
  }, []);
  const rompu = phase !== 'charge';
  useEffect(() => {
    if (!rompu) return;
    sonRef.current?.('destruction_hit');
    eclatsRef.current?.emettre('duel', medaillonRef.current, { centre: true });
    eclatsRef.current?.emettre('revelation', medaillonRef.current, { rarete: 'rare' });
  }, [rompu]);

  const medaillon = (chiffre) => (
    <span className="rpg-niveau-scene__face" data-cadre={cadreDeProfil(profil)?.id}>
      <span className="rpg-niveau-scene__visage">{avatar ? <img src={vignetteAvatar(avatar.id, BASE_URL)} alt="" draggable="false" /> : <b>{glypheEmbleme(profil)}</b>}</span>
      <strong>{chiffre}</strong>
    </span>
  );
  return (
    <div className={`rpg-niveau-scene is-${phase}`} role="dialog" aria-modal="true" aria-labelledby="rpg-niveau-titre"
      data-niveau-scene={montee.vers} onClick={() => setPhase('fini')}>
      <div className="rpg-niveau-scene__medaillon" ref={medaillonRef} aria-hidden="true">
        {rompu ? <div className="rpg-niveau-scene__neuf">{medaillon(montee.vers)}</div> : null}
        {phase !== 'fini' && <><i className="rpg-niveau-scene__moitie">{medaillon(avant)}</i><i className="rpg-niveau-scene__moitie is-droite">{medaillon(avant)}</i></>}
      </div>
      <div className="rpg-niveau-scene__texte">
        <h2 id="rpg-niveau-titre">Niveau {montee.vers}</h2>
        <p>{rang.nom}</p>
        <ul aria-label="Vos récompenses">
          {recompenses.map(({ cle, sorte, nom, image, glyphe }, i) => (
            <li key={cle} style={{ '--i': i }}>
              {image ? <img src={image} alt="" draggable="false" /> : <span aria-hidden="true">{glyphe}</span>}
              <span><small>{sorte}</small><b>{nom}</b></span>
            </li>
          ))}
        </ul>
        <button ref={suiteRef} type="button" className="rpg-niveau-scene__suite" data-niveau-suite onClick={(event) => { event.stopPropagation(); onPlaySfx?.('select'); onSuite?.(); }}>
          {montee.ouverture ? `Ouvrir ${montee.niveaux > 1 ? 'mes paquets' : 'mon paquet'}` : 'Continuer'}
        </button>
      </div>
      <RpgBoosterEclats ref={eclatsRef} />
    </div>
  );
}
