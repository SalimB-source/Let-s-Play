/** Profil : identité et progression à gauche, personnalisation par onglets
 * à droite. Le composant reste présentationnel : XP, droits cosmétiques et
 * sauvegardes sont gérés par les modules et callbacks existants.
 * Les apparences sont appliquées à la sélection ; le pseudo est validé par
 * un formulaire séparé. Les cadres et titres gagnés sont affichés ici, mais
 * leur choix reste sur la piste de progression. */

import { useEffect, useMemo, useRef, useState } from 'react';
import './rpg-profil.css';
import {
  COURBE,
  EMBLEMES,
  boostersDus,
  glypheEmbleme,
  progressionDeXp,
  pseudoLisible,
  xpLisible,
} from './rpgProfil.js';
import { RPG_AVATARS, avatarDeProfil, vignetteAvatar } from './rpgAvatars.js';
import { RPG_PLATEAUX, vignettePlateau } from './rpgPlateaux.js';
import { cadreDeProfil, titreDeProfil } from './rpgProfilGains.js';
import { prochaineAlternative } from './rpgCardArtAlternatives.js';
import { herosEnScene } from './rpgVeillee.js';

/** Le préfixe de `public/` : `/Let-s-Play/` en ligne, `/` sur le bureau. */
const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** Icônes vectorielles : les emblèmes ne dépendent plus des polices emoji. */
function ProfilEmbleme({ id }) {
  const dessins = {
    sablier: <path d="M6 3h12M6 21h12M7 3c0 5 2 6 5 9-3 3-5 4-5 9M17 3c0 5-2 6-5 9 3 3 5 4 5 9M9 7h6M9 17h6" />,
    astre: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="m12 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" />
      </>
    ),
    sonde: (
      <>
        <path d="m5 21 12-15M11 4c4-2 7-1 10 3l-3 3-4-4M4 16l5 4" />
      </>
    ),
    corbeau: <path d="M18 4A9 9 0 1 0 20 18 8 8 0 0 1 18 4Z" />,
    lanterne: (
      <>
        <path d="M8 7h8l2 13H6L8 7ZM9 7V4h6v3M10 20v2M14 20v2M3 10H1M23 10h-2M4 3 2 1M20 3l2-2" />
        <path d="m12 10 2 4-2 3-2-3Z" />
      </>
    ),
    registre: (
      <>
        <rect x="5" y="3" width="15" height="18" rx="2" />
        <path d="M8 3v18M11 8h6M11 12h6M11 16h4" />
      </>
    ),
  };
  return (
    <svg
      className="rpg-profil__embleme-svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {dessins[id] ?? dessins.sablier}
    </svg>
  );
}

export default function RpgProfilJoueur({
  profil = null,
  nomCompte = null,
  onRenommer = null,
  onChoisirEmbleme = null,
  onChoisirAvatar = null,
  onChoisirPlateau = null,
  onPlaySfx = null,
  onExit = null,
  onOuvrirSouk = null,
}) {
  const barre = useMemo(() => progressionDeXp(profil?.xp ?? 0), [profil?.xp]);
  const { niveau, into, need, percent, reste, maximal } = barre;
  // La barre ne promet pas que des paquets : chaque niveau ouvre aussi une
  // illustration alternative d'une carte (voir `rpgCardArtAlternatives.js`).
  // On l'annonce ici, là où l'XP se gagne, et le Catalogue la montre ensuite.
  const illustrationSuivante = prochaineAlternative(niveau);
  const glyphe = glypheEmbleme(profil);
  const avatar = avatarDeProfil(profil);
  const heros = herosEnScene(avatar?.id ?? null, { id: null }, BASE_URL);
  const plateauChoisi = profil?.plateau ?? null;
  // Le nom de ce qui est choisi s'écrit sur l'étiquette du geste : cliquer doit
  // se **voir** ailleurs que sur un anneau de 44 px — le cachet du médaillon et
  // l'étiquette le disent, même quand la tuile choisie a défilé hors de vue.
  const emblemeChoisi = EMBLEMES.find((embleme) => embleme.glyphe === glyphe) ?? EMBLEMES[0];
  const tableChoisie = RPG_PLATEAUX.find((table) => table.id === plateauChoisi) ?? null;
  // Ce que le joueur **porte** parmi ce qu'il a gagné : un cadre de médaillon et
  // un titre. Les deux se calculent — un gain que le niveau ne donne pas ne se
  // porte pas, même écrit dans une sauvegarde.
  const cadrePorte = cadreDeProfil(profil);
  const titrePorte = titreDeProfil(profil);
  const dus = boostersDus(profil);

  const [personnalisation, setPersonnalisation] = useState('visage');
  const nom = pseudoLisible(profil, nomCompte);
  const [saisie, setSaisie] = useState(nom);
  const [modifie, setModifie] = useState(false);
  const [confirmationNom, setConfirmationNom] = useState('');
  const saisieRef = useRef(null);
  // Le pseudo peut arriver après le premier rendu (compte restauré, connexion) :
  // la saisie suit tant que le joueur n'a rien tapé.
  useEffect(() => {
    if (!modifie) setSaisie(nom);
  }, [nom, modifie]);

  const enregistrer = () => {
    const propre = saisie.trim();
    const change = onRenommer?.(propre);
    onPlaySfx?.(change ? 'select' : 'erreur');
    setConfirmationNom(change ? 'Pseudo enregistré.' : 'Le pseudo n’a pas pu être enregistré. Réessayez.');
    if (change) {
      setModifie(false);
      setSaisie(propre);
      saisieRef.current?.blur?.();
    }
  };

  return (
    <main className="rpg-profil" aria-label="Profil du joueur" data-profil>
      <header className="rpg-profil__page-heading">
        <div>
          <p className="rpg-dashboard-kicker">VOTRE PROFIL</p>
          <h2>Votre identité, votre style.</h2>
          <p>Un visage, un emblème, une table. Faites de Bab El votre terrain.</p>
        </div>
        <button
          type="button"
          className="rpg-menu-button rpg-profil__retour"
          data-profil-retour
          onClick={() => {
            onPlaySfx?.('menu');
            onExit?.();
          }}
        >
          <span aria-hidden="true">←</span> Menu
        </button>
      </header>

      <div className="rpg-profil__carte">
        {/* Le héros choisi, en pied dans la tour : changer de visage le remplace. */}
        <div className="rpg-profil__heros" aria-hidden="true">
          <img key={heros.id} className={heros.miroir ? 'is-miroir' : undefined} src={heros.src} alt="" draggable="false" data-profil-heros={heros.id} />
        </div>
        <section className="rpg-profil__identite" aria-label="Votre carte de duelliste">
          <span className="rpg-profil__tete" data-profil-cadre={cadrePorte.id}>
            <span
              className={`rpg-profil__medaillon${avatar ? ' rpg-profil__medaillon--visage' : ''}`}
              style={avatar ? { backgroundImage: `url("${vignetteAvatar(avatar.id, BASE_URL)}")` } : undefined}
              data-profil-medaille={avatar?.id ?? 'glyphe'}
              data-profil-avatar-image={avatar?.id ?? undefined}
            >
              {avatar ? null : <ProfilEmbleme id={emblemeChoisi.id} />}
            </span>
            {/* Le cachet de cire : quand le médaillon porte un visage, l'emblème
              choisi se pose dessus en sceau — sans visage, c'est le médaillon
              lui-même qui porte le glyphe, et le répéter ici ne ferait que
              charger la carte. Un emblème se lit donc toujours, une seule fois. */}
            {avatar ? (
              <span className="rpg-profil__cachet" aria-hidden="true" data-profil-cachet={emblemeChoisi.id}>
                <ProfilEmbleme id={emblemeChoisi.id} />
              </span>
            ) : null}
          </span>
          <h2 className="rpg-profil__nom" data-profil-pseudo={nom}>
            {nom}
          </h2>
          {titrePorte ? (
            <p className="rpg-profil__titre" data-profil-titre={titrePorte.id}>
              {titrePorte.nom}
            </p>
          ) : null}
          <p className="rpg-profil__niveau" data-profil-niveau={niveau}>
            Niveau {niveau}
            {maximal ? ' — maximal' : ''}
          </p>

          {/* La barre reste un `progressbar` complet : la progression ne passe pas
            par la couleur seule, le chiffre est écrit dessous (dossier 04, §6). */}
          <div
            className="rpg-profil__xp-piste"
            role="progressbar"
            aria-valuenow={into}
            aria-valuemin={0}
            aria-valuemax={need || 0}
            aria-label={`Expérience du niveau ${niveau}${maximal ? ' — niveau maximal' : ` : ${into} XP sur ${need}`}`}
            data-profil-xp={into}
            data-profil-xp-need={need}
            data-profil-xp-maximal={maximal || undefined}
          >
            <i style={{ width: `${percent}%` }} data-profil-xp-percent={percent} />
          </div>
          <p className="rpg-profil__xp-lecture" data-profil-xp-reste={reste}>
            {maximal ? 'Plus aucun palier à franchir.' : `${xpLisible(into)} / ${xpLisible(need)} XP`}
          </p>
          {illustrationSuivante ? (
            <p
              className="rpg-profil__alternative"
              data-profil-alternative-niveau={illustrationSuivante.niveau}
              data-profil-alternative-carte={illustrationSuivante.carteId}
            >
              <svg
                className="rpg-profil__alternative-icone"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="m4 17 6-6 4 4 3-3 4 5" />
                <circle cx="16" cy="8" r="1" />
              </svg>
              {`Gagnez cette carte en montant au niveau ${illustrationSuivante.niveau} — ${illustrationSuivante.nom}`}
            </p>
          ) : (
            <p className="rpg-profil__alternative is-complet" data-profil-alternative-complet>
              <svg
                className="rpg-profil__alternative-icone"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="m4 17 6-6 4 4 3-3 4 5" />
                <circle cx="16" cy="8" r="1" />
              </svg>
              L’échelle des illustrations alternatives est couverte — le reste s’achète au Catalogue.
            </p>
          )}

          {dus > 0 && (
            <p className="rpg-profil__attente" role="status" data-profil-attente={dus}>
              <button
                type="button"
                className="rpg-profil__attente-aller"
                data-profil-attente-aller
                onClick={() => {
                  onPlaySfx?.('menu');
                  onOuvrirSouk?.();
                }}
              >
                <span aria-hidden="true">✦</span>
                {dus === 1 ? 'Un paquet vous attend' : `${dus} paquets vous attendent`}
              </button>
            </p>
          )}

          <form
            className="rpg-profil__pseudo"
            data-profil-identite
            onSubmit={(event) => {
              event.preventDefault();
              enregistrer();
            }}
          >
            <label htmlFor="rpg-profil-pseudo">Votre pseudo</label>
            <input
              id="rpg-profil-pseudo"
              ref={saisieRef}
              type="text"
              value={saisie}
              maxLength={COURBE.pseudoMax}
              placeholder="Gardien de Bab El"
              aria-label="Votre pseudo"
              data-profil-pseudo-saisie
              onChange={(event) => {
                setSaisie(event.target.value);
                setModifie(true);
                setConfirmationNom('');
              }}
            />
            <button
              type="submit"
              className="rpg-menu-button"
              data-profil-pseudo-enregistrer
              disabled={!modifie || !saisie.trim() || saisie.trim() === nom}
            >
              Enregistrer
            </button>
          </form>
          <p className="rpg-profil__confirmation" role="status" aria-live="polite">
            {confirmationNom}
          </p>
          {modifie && !saisie.trim() && (
            <p className="rpg-profil__note" data-profil-pseudo-vide>
              Un champ vide n’efface pas votre nom.
            </p>
          )}
        </section>
        <section className="rpg-profil__personnalisation" aria-labelledby="rpg-profil-personnalisation">
          <div className="rpg-profil__section-heading">
            <h3 id="rpg-profil-personnalisation">Personnalisez votre présence</h3>
            <p>Choisissez une apparence. Vos sélections sont enregistrées immédiatement.</p>
          </div>
          <div className="rpg-profil__onglets" role="tablist" aria-label="Personnalisation du profil">
            {[
              ['visage', 'Visage'],
              ['embleme', 'Emblème'],
              ['table', 'Table'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                id={`rpg-profil-onglet-${id}`}
                aria-selected={personnalisation === id}
                aria-controls={`rpg-profil-panneau-${id}`}
                tabIndex={personnalisation === id ? 0 : -1}
                onClick={() => {
                  setPersonnalisation(id);
                  onPlaySfx?.('menu');
                }}
                onKeyDown={(event) => {
                  const ids = ['visage', 'embleme', 'table'];
                  const index = ids.indexOf(id);
                  const suivant =
                    event.key === 'ArrowRight'
                      ? (index + 1) % 3
                      : event.key === 'ArrowLeft'
                        ? (index + 2) % 3
                        : event.key === 'Home'
                          ? 0
                          : event.key === 'End'
                            ? 2
                            : null;
                  if (suivant === null) return;
                  event.preventDefault();
                  setPersonnalisation(ids[suivant]);
                  event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[suivant]?.focus();
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {/* Qui l'on est : trois gestes, chacun sur sa ligne, aucun chiffre. */}
          <div className="rpg-profil__choix">
            <section
              role="tabpanel"
              id="rpg-profil-panneau-visage"
              aria-labelledby="rpg-profil-onglet-visage"
              hidden={personnalisation !== 'visage'}
              tabIndex={0}
            >
              <span className="rpg-profil__etiquette" id="rpg-profil-visage" aria-hidden="true">
                Visage{avatar ? <b> · {avatar.nom}</b> : null}
              </span>
              <div
                className="rpg-profil__avatars"
                role="group"
                aria-labelledby="rpg-profil-visage"
                data-profil-avatars={RPG_AVATARS.length}
              >
                {RPG_AVATARS.map((figure) => {
                  const choisi = avatar?.id === figure.id;
                  return (
                    <button
                      key={figure.id}
                      type="button"
                      className={`rpg-profil__avatar${choisi ? ' is-choisi' : ''}`}
                      aria-pressed={choisi}
                      aria-label={`${figure.nom} — ${figure.fonction}`}
                      title={`${figure.nom} — ${figure.fonction}`}
                      data-profil-avatar={figure.id}
                      style={{ backgroundImage: `url("${vignetteAvatar(figure.id, BASE_URL)}")` }}
                      onClick={() => {
                        const change = onChoisirAvatar?.(figure.id);
                        onPlaySfx?.(change ? 'select' : 'menu');
                      }}
                    >
                      <span className="rpg-profil__avatar-nom" aria-hidden="true">
                        {figure.nom}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section
              role="tabpanel"
              id="rpg-profil-panneau-embleme"
              aria-labelledby="rpg-profil-onglet-embleme"
              hidden={personnalisation !== 'embleme'}
              tabIndex={0}
            >
              <span className="rpg-profil__etiquette" id="rpg-profil-cachet" aria-hidden="true">
                Emblème<b> · {emblemeChoisi.nom}</b>
              </span>
              <div
                className="rpg-profil__emblemes"
                role="group"
                aria-labelledby="rpg-profil-cachet"
                data-profil-emblemes={EMBLEMES.length}
              >
                {EMBLEMES.map((embleme) => {
                  const choisi = glyphe === embleme.glyphe;
                  return (
                    <button
                      key={embleme.id}
                      type="button"
                      className={`rpg-profil__embleme${choisi ? ' is-choisi' : ''}`}
                      aria-pressed={choisi}
                      aria-label={embleme.nom}
                      title={embleme.nom}
                      data-profil-embleme={embleme.id}
                      onClick={() => {
                        const change = onChoisirEmbleme?.(embleme.id);
                        onPlaySfx?.(change ? 'select' : 'menu');
                      }}
                    >
                      <ProfilEmbleme id={embleme.id} />
                      <span className="rpg-profil__embleme-nom">{embleme.nom}</span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section
              role="tabpanel"
              id="rpg-profil-panneau-table"
              aria-labelledby="rpg-profil-onglet-table"
              hidden={personnalisation !== 'table'}
              tabIndex={0}
            >
              <span className="rpg-profil__etiquette" id="rpg-profil-table" aria-hidden="true">
                Table<b> · {tableChoisie ? tableChoisie.nom : 'au gré du deck'}</b>
              </span>
              <div
                className="rpg-profil__plateaux"
                role="group"
                aria-labelledby="rpg-profil-table"
                data-profil-plateaux={RPG_PLATEAUX.length}
              >
                <button
                  type="button"
                  className={`rpg-profil__plateau rpg-profil__plateau--auto${plateauChoisi ? '' : ' is-choisi'}`}
                  aria-pressed={!plateauChoisi}
                  aria-label="Au gré du deck — le terrain que votre paquet impose"
                  title="Au gré du deck — le terrain que votre paquet impose"
                  data-profil-plateau-auto
                  onClick={() => {
                    const change = onChoisirPlateau?.(null);
                    onPlaySfx?.(change ? 'select' : 'menu');
                  }}
                >
                  <span aria-hidden="true">✦</span>
                  Au gré
                  <br />
                  du deck
                </button>
                {RPG_PLATEAUX.map((table) => {
                  const choisi = plateauChoisi === table.id;
                  return (
                    <button
                      key={table.id}
                      type="button"
                      className={`rpg-profil__plateau${choisi ? ' is-choisi' : ''}`}
                      aria-pressed={choisi}
                      aria-label={`${table.nom} — ${table.lieu}`}
                      title={`${table.nom} — ${table.lieu}`}
                      data-profil-plateau={table.id}
                      style={{ backgroundImage: `url("${vignettePlateau(table, BASE_URL)}")` }}
                      onClick={() => {
                        const change = onChoisirPlateau?.(table.id);
                        onPlaySfx?.(change ? 'select' : 'menu');
                      }}
                    >
                      {/* Le nom peint sur la tuile : une table se choisit aussi en
                      la lisant. Le nom accessible porte déjà nom et lieu. */}
                      <span className="rpg-profil__plateau-nom" aria-hidden="true">
                        {table.nom}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
