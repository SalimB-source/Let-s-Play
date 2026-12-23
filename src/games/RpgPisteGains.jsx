/**
 * La tour des récompenses — src/games/RpgPisteGains.jsx
 * ------------------------------------------------------
 * L'écran Progression : à gauche (en haut sur un téléphone debout), le niveau,
 * le rang et la barre d'XP ; à côté, les 60 niveaux empilés comme les étages
 * d'une tour. On part du bas, le niveau 60 est au sommet, et l'écran s'ouvre
 * sur le niveau en cours.
 *
 * Chaque étage montre sa récompense dans un cadre de carte « Sablier », la
 * nomme, et porte sur place son geste : équiper un cadre ou un titre gagné,
 * ouvrir la fiche d'une carte. Rien ne se cache derrière une sélection.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './rpg-souk.css';
import './rpg-piste-gains.css';
import { COURBE, glypheEmbleme, progressionDuProfil, rangDeNiveau, xpLisible, xpTotalDuNiveau } from './rpgProfil.js';
import { cadreDeProfil, gainsDuNiveau, titreDeProfil, vignetteDosDeCarte } from './rpgProfilGains.js';
import { avatarDeProfil, vignetteAvatar } from './rpgAvatars.js';
import { ALTERNATIVES_DE_L_ECHELLE, illustrationAlternativeUrl } from './rpgCardArtAlternatives.js';
import { cardById } from './rpgCards.js';
import { cadreRecompense, corpsNomRecompense } from './rpgCadreRecompense.js';
import RpgPaquetChemin from './RpgPaquetChemin.jsx';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

const ALTERNATIVES_PAR_NIVEAU = new Map(
  ALTERNATIVES_DE_L_ECHELLE.map((entree) => [entree.niveau, entree]),
);

const LIBELLES_SORTE = Object.freeze({
  paquet: 'Paquet',
  rang: 'Rang',
  cadre: 'Cadre',
  titre: 'Titre',
  alternative: 'Illustration',
});

/** Le décor derrière la tour : celle du prochain rang. */
const DECORS_RANG = Object.freeze({
  'sans-nom': 'tour-des-sables',
  lanterne: 'tour-du-souk',
  sondeur: 'tour-des-abysses',
  veilleur: 'tour-oubliee',
  gardien: 'tour-du-fjord',
  horloger: 'tour-des-corsaires',
  souffleur: 'tour-du-sablier-renverse',
  vigie: 'tour-du-corbeau',
  passeur: 'tour-du-soleil-rouge',
  astrolabe: 'tour-des-listes',
});
const vignetteRang = (id) => `${BASE_URL}profil/rangs/${id}.webp`;

/** « l’Arpenteur » s'écrit « L’Arpenteur » quand il ouvre une ligne. */
const majuscule = (nom) => nom.charAt(0).toUpperCase() + nom.slice(1);
const fond = (url) => ({ backgroundImage: `url("${url}")` });

function construirePaliers({ niveau, maximal, percent }) {
  const liste = [];
  for (let n = COURBE.niveauMax; n >= 1; n -= 1) {
    const gains = gainsDuNiveau(n);
    const alternative = ALTERNATIVES_PAR_NIVEAU.get(n) ?? null;
    const carteAlt = alternative ? cardById(alternative.carteId) : null;
    const cosmetique = gains.find((g) => g.sorte === 'cadre' || g.sorte === 'titre') ?? null;
    const rangGain = gains.find((g) => g.sorte === 'rang') ?? null;
    const etat = maximal || n < niveau ? 'gagne' : n === niveau ? 'courant' : 'verrouille';

    // Une seule récompense est peinte : illustration, puis cosmétique, puis rang.
    // Les autres sont écrites dessous.
    const vedette = alternative
      ? { sorte: 'alternative', nom: (carteAlt?.name ?? alternative.nom).split(',')[0] }
      : cosmetique ?? rangGain ?? { sorte: 'paquet', nom: 'Paquet du Souk' };
    const aussi = [
      alternative && cosmetique && `${LIBELLES_SORTE[cosmetique.sorte]} : ${majuscule(cosmetique.nom)}`,
      vedette !== rangGain && rangGain && `Rang : ${rangGain.nom}`,
      // Le niveau 1 est celui du départ : aucun paquet n'y est offert.
      vedette.sorte !== 'paquet' && n > 1 && '+ 1 paquet',
    ].filter(Boolean);

    // Le filet monte d'un étage à l'autre : la moitié haute du niveau en cours
    // se remplit d'abord, puis la moitié basse du suivant.
    const avance = maximal ? 0 : percent * 2;
    const filet = {
      '--piste-haut': `${n < niveau ? 100 : n === niveau ? Math.min(100, avance) : 0}%`,
      '--piste-bas': `${n <= niveau ? 100 : n === niveau + 1 ? Math.max(0, avance - 100) : 0}%`,
    };
    liste.push({ niveau: n, etat, gagne: etat !== 'verrouille', alternative, carteAlt, cosmetique, vedette, aussi, filet });
  }
  return liste;
}

function Laurier() {
  return (
    <svg className="rpg-piste__laurier" viewBox="0 0 120 100" aria-hidden="true">
      <path d="M60 92C28 88 14 62 20 26M60 92C92 88 106 62 100 26" fill="none" stroke="#f0cf86" strokeWidth="2.5" strokeLinecap="round" />
      <g fill="#e3b65c">
        {[0, 1, 2, 3, 4].flatMap((i) => {
          const y = 32 + i * 12;
          const x = 19 + i * i * 1.6;
          return [[x - 6, y, 48], [x + 8, y - 2, -52], [126 - x, y, -48], [112 - x, y - 2, 52]]
            .map(([cx, cy, angle]) => <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx="8" ry="3.6" transform={`rotate(${angle} ${cx} ${cy})`} />);
        })}
      </g>
      <path d="M60 26 66 41 82 42 69 52 74 68 60 59 46 68 51 52 38 42 54 41Z" fill="#fff0c4" stroke="#6d4516" strokeWidth="2" />
    </svg>
  );
}

/** Une récompense dans son cadre de carte. Décorative : le texte est à côté. */
function CarteRecompense({ sorte, nom, gagne, children }) {
  return (
    <span className={`rpg-piste__carte-gain rpg-piste__carte-gain--${sorte}${gagne ? '' : ' is-scellee'}`} aria-hidden="true">
      <span className="rpg-piste__tuile-face">{children}</span>
      <span className="rpg-piste__cadre" style={{ backgroundImage: cadreRecompense(sorte) }} />
      <span className="rpg-piste__bandeau" style={{ fontSize: `${corpsNomRecompense(nom)}cqw` }}>{nom}</span>
      {gagne ? (
        <span className="rpg-piste__sceau">
          <svg className="rpg-piste__coche-svg" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.6 9.6 17.2 19.2 7.2" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : (
        <span className="rpg-piste__sceau rpg-piste__verrou">
          <svg viewBox="0 0 24 24">
            <path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" strokeWidth="2.6" />
            <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" fill="currentColor" />
          </svg>
        </span>
      )}
    </span>
  );
}

export default function RpgPisteGains({
  profil = null,
  paquetsEnAttente = 0,
  onChoisirCadre = null,
  onChoisirTitre = null,
  onOuvrirSouk = null,
  onOuvrirCarte = null,
  onPlaySfx = null,
}) {
  const barre = useMemo(() => progressionDuProfil(profil ?? null), [profil]);
  const { rang, prochain: prochainRang } = useMemo(() => rangDeNiveau(barre.niveau), [barre.niveau]);
  const paliers = useMemo(() => construirePaliers(barre), [barre]);
  const cadrePorte = cadreDeProfil(profil);
  const titrePorte = titreDeProfil(profil);
  const dus = Math.max(0, Math.floor(Number(paquetsEnAttente) || 0));
  const dos = vignetteDosDeCarte(BASE_URL);
  const visage = vignetteAvatar(avatarDeProfil(profil)?.id, BASE_URL);

  const tourRef = useRef(null);
  const courantRef = useRef(null);
  const [horsDeVue, setHorsDeVue] = useState(false);

  /** Où faire défiler la tour pour poser le niveau en cours un peu sous le milieu. */
  const hauteurDuCourant = useCallback(() => {
    const tour = tourRef.current;
    const etage = courantRef.current;
    if (!tour || !etage) return 0;
    return etage.offsetTop + etage.offsetHeight / 2 - tour.clientHeight * 0.58;
  }, []);

  useLayoutEffect(() => {
    if (tourRef.current) tourRef.current.scrollTop = hauteurDuCourant();
  }, [barre.niveau, hauteurDuCourant]);

  // Tourner le téléphone change la hauteur des étages : on revient au niveau en
  // cours, sauf si le joueur était parti lire plus haut ou plus bas.
  const horsDeVueRef = useRef(false);
  useEffect(() => {
    const recaler = () => {
      if (tourRef.current && !horsDeVueRef.current) tourRef.current.scrollTop = hauteurDuCourant();
    };
    window.addEventListener('resize', recaler);
    return () => window.removeEventListener('resize', recaler);
  }, [hauteurDuCourant]);

  const surveiller = () => {
    const tour = tourRef.current;
    const etage = courantRef.current;
    if (!tour || !etage) return;
    const loin = etage.offsetTop + etage.offsetHeight < tour.scrollTop
      || etage.offsetTop > tour.scrollTop + tour.clientHeight;
    horsDeVueRef.current = loin;
    setHorsDeVue(loin);
  };

  const revenirAuNiveauActuel = () => {
    onPlaySfx?.('menu');
    const calme = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    tourRef.current?.scrollTo?.({ top: hauteurDuCourant(), behavior: calme ? 'auto' : 'smooth' });
  };

  const estPorte = (cosmetique) => (cosmetique.sorte === 'cadre'
    ? cadrePorte.id === cosmetique.id
    : titrePorte?.id === cosmetique.id);

  const basculerCosmetique = (cosmetique) => {
    const choisir = cosmetique.sorte === 'cadre' ? onChoisirCadre : onChoisirTitre;
    const change = choisir?.(estPorte(cosmetique) ? null : cosmetique.id);
    onPlaySfx?.(change ? 'select' : 'menu');
  };

  const peindre = ({ vedette, alternative, gagne }) => {
    if (vedette.sorte === 'alternative') {
      // Une illustration pas encore gagnée ne charge jamais sa peinture : elle
      // reste face cachée.
      return <span className="rpg-piste__peinture" style={fond(gagne ? illustrationAlternativeUrl(alternative) : dos)} />;
    }
    if (vedette.sorte === 'rang') return <span className="rpg-piste__peinture" style={fond(vignetteRang(vedette.id))} />;
    if (vedette.sorte === 'cadre') {
      return (
        <span className="rpg-piste__medaillon" data-cadre={vedette.id}>
          <span style={visage ? fond(visage) : undefined}>{visage ? null : glypheEmbleme(profil)}</span>
        </span>
      );
    }
    if (vedette.sorte === 'titre') return <Laurier />;
    return <RpgPaquetChemin dos={dos} />;
  };

  return (
    <section
      className="rpg-piste"
      aria-label="Récompenses de niveau"
      data-piste
      data-piste-rang={prochainRang?.id ?? 'maximal'}
    >
      <span
        className="rpg-piste__decor"
        style={fond(`${BASE_URL}sablier-tours/${DECORS_RANG[(prochainRang ?? rang).id]}.jpg`)}
        aria-hidden="true"
      />

      <header className="rpg-piste__tete">
        <div className="rpg-piste__joueur">
          <span className="rpg-piste__piece rpg-piste__piece--geante"><span className="rpg-piste__lecture">Niveau </span>{barre.niveau}</span>
          <div className="rpg-piste__identite">
            <span className="rpg-piste__surtitre">Votre rang</span>
            <h2>{rang.nom}</h2>
            <div
              className="rpg-piste__jauge"
              role="progressbar"
              aria-label={`Progression vers le niveau ${barre.suivant ?? barre.niveau}`}
              aria-valuenow={barre.percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <span style={{ width: `${barre.percent}%` }} />
            </div>
            <p className="rpg-piste__compteur">
              {barre.maximal ? (
                <><span><b>{xpLisible(barre.xp)} XP</b></span><span>Niveau maximal atteint</span></>
              ) : (
                <>
                  <span><b>{xpLisible(barre.into)}</b> / {xpLisible(barre.need)} XP</span>
                  <span>Niveau {barre.suivant} dans <b>{xpLisible(barre.reste)} XP</b></span>
                </>
              )}
            </p>
          </div>
        </div>

        {dus > 0 && onOuvrirSouk && (
          <button
            type="button"
            className="rpg-piste__action rpg-piste__action--souk"
            data-piste-du={dus}
            onClick={() => { onPlaySfx?.('menu'); onOuvrirSouk(); }}
          >
            {dus > 1 ? `Ouvrir mes ${dus} paquets` : 'Ouvrir mon paquet'}
          </button>
        )}

        <div className="rpg-piste__but" data-piste-accroche>
          <CarteRecompense sorte="rang" nom={(prochainRang ?? rang).nom} gagne={!prochainRang}>
            <span className="rpg-piste__peinture" style={fond(vignetteRang((prochainRang ?? rang).id))} />
          </CarteRecompense>
          <div>
            <span className="rpg-piste__surtitre">
              {prochainRang ? `Prochain rang · niveau ${prochainRang.niveau}` : 'Dernier rang'}
            </span>
            <h3>{(prochainRang ?? rang).nom}</h3>
            <p className="rpg-piste__phrase">{(prochainRang ?? rang).phrase}</p>
            {prochainRang && <p>Encore <b>{xpLisible(xpTotalDuNiveau(prochainRang.niveau) - barre.xp)} XP</b></p>}
          </div>
        </div>
      </header>

      <div className="rpg-piste__tour" ref={tourRef} onScroll={surveiller} tabIndex={0} role="group" aria-label="Les 60 niveaux">
        <ol className="rpg-piste__etages" reversed data-piste-paliers={paliers.length}>
          {paliers.map((palier) => {
            const { niveau, vedette, cosmetique, carteAlt, gagne } = palier;
            const estCourant = niveau === barre.niveau;
            const porte = Boolean(cosmetique) && estPorte(cosmetique);
            return (
              <li
                key={niveau}
                ref={estCourant ? courantRef : undefined}
                className={[
                  'rpg-piste__palier',
                  `rpg-piste__palier--${vedette.sorte}`,
                  gagne ? 'is-gagne' : 'is-verrouille',
                  estCourant ? 'is-courant' : '',
                ].filter(Boolean).join(' ')}
                style={palier.filet}
                data-palier={niveau}
                data-palier-etat={palier.etat}
                data-palier-gain={vedette.sorte}
                aria-current={estCourant ? 'step' : undefined}
              >
                <span className="rpg-piste__piece">
                  <span className="rpg-piste__lecture">Niveau </span>{niveau}
                  <span className="rpg-piste__lecture">{estCourant ? ', niveau actuel' : gagne ? ', débloqué' : ', verrouillé'}</span>
                </span>
                <CarteRecompense sorte={vedette.sorte} nom={LIBELLES_SORTE[vedette.sorte]} gagne={gagne}>
                  {peindre(palier)}
                </CarteRecompense>
                <div className="rpg-piste__texte">
                  <b><span className="rpg-piste__lecture">{LIBELLES_SORTE[vedette.sorte]} : </span>{majuscule(vedette.nom)}</b>
                  {palier.aussi.map((ligne) => <span key={ligne}>{ligne}</span>)}
                  {!gagne && <span className="rpg-piste__encore">Encore {xpLisible(xpTotalDuNiveau(niveau) - barre.xp)} XP</span>}
                  {gagne && (cosmetique || (carteAlt && onOuvrirCarte)) && (
                    <div className="rpg-piste__gestes">
                      {cosmetique && (
                        <button
                          type="button"
                          className={`rpg-piste__action${porte ? ' is-porte' : ''}`}
                          data-gain-cadre={cosmetique.sorte === 'cadre' ? cosmetique.id : undefined}
                          data-gain-titre={cosmetique.sorte === 'titre' ? cosmetique.id : undefined}
                          aria-pressed={porte}
                          aria-label={`Porter ${majuscule(cosmetique.nom)}`}
                          onClick={() => basculerCosmetique(cosmetique)}
                        >
                          {porte ? 'Porté' : 'Porter'}
                        </button>
                      )}
                      {carteAlt && onOuvrirCarte && (
                        <button
                          type="button"
                          className="rpg-piste__action rpg-piste__action--sobre"
                          aria-label={`Voir la carte ${carteAlt.name}`}
                          onClick={() => { onPlaySfx?.('menu'); onOuvrirCarte(carteAlt); }}
                        >
                          Voir
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {horsDeVue && (
        <button type="button" className="rpg-piste__action rpg-piste__retour-courant" onClick={revenirAuNiveauActuel}>
          Revenir au niveau {barre.niveau}
        </button>
      )}
    </section>
  );
}
