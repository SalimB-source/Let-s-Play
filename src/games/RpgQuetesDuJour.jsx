/**
 * Rampe inférieure des quêtes du jour dans l'accueil « Jouer ».
 *
 * Chaque quête affiche sa fraction d'avancement, puis le coffre et son gain
 * côte à côte, puis l'objectif en toutes lettres sous le coffre. Le métal du
 * coffre dit le gain ; les récompenses du cycle et de la semaine restent
 * disponibles sous forme de boutons, sans ajouter de quatrième coffre.
 *
 * Pas de raccourci vers le Souk ici : l'onglet Souk de la barre latérale porte
 * déjà le solde et l'entrée, et la rampe n'a que faire d'un bouton de plus.
 *
 * Aucune arithmétique de quête ne vit ici : le composant lit `vueDeLaQuete` et
 * les barèmes partagés, et relaie les gestes du portefeuille.
 */
import { GAINS } from './rpgCredits.js';
import {
  JOURS_DE_LA_SERIE, PALIERS, cachetDeLaSemaineDisponible, cachetDisponible,
  joursAvantLeCachetDeLaSemaine, quetesAReclamer, remplacementDisponible, serieComplete, vueDeLaQuete,
} from './rpgQuetes.js';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import RpgCoffreDore from './RpgCoffreDore.jsx';
import { libelleCoffre } from './rpgCoffreMetal.js';
import './rpg-quetes-jour.css';

/**
 * La barre d'avancement, seule au-dessus du coffre. La fraction chiffrée n'est
 * plus écrite à l'écran : elle reste dans les attributs du `progressbar`, donc
 * les lecteurs d'écran l'annoncent toujours, et dans un `data-*` pour le debug.
 */
function Jauge({ pct, progres, objectif, libelle, ...reste }) {
  return (
    <div
      className="rpg-quests-jour__jauge"
      role="progressbar"
      aria-label={libelle}
      aria-valuenow={progres}
      aria-valuemin={0}
      aria-valuemax={objectif}
      {...reste}
    >
      <span className="rpg-quests-jour__jauge-piste" aria-hidden="true">
        <span className="rpg-quests-jour__jauge-remplie" style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
}

/** Une quête du jour présentée en médaillon circulaire + capsule d'objectif. */
function LigneQuete({ id, etatQuetes, onReclamer, onRemplacer, peutRemplacer, onPlaySfx }) {
  const vue = vueDeLaQuete(etatQuetes, id);
  if (!vue) return null;
  const { quete, progres, reste, pourcent, reclamee, terminee, etat } = vue;
  const palierLibelle = PALIERS[quete.palier] ?? quete.palier;
  const reclamer = () => {
    const gagne = onReclamer?.(id);
    onPlaySfx?.(gagne ? 'select' : 'erreur');
  };
  // On ne propose le changement que sur une quête encore en cours : ni sur un
  // coffre déjà ouvert (la récompense est payée), ni sur un coffre prêt (on ne
  // jette pas un gain qui n'attend plus qu'un clic).
  const changeable = etat === 'encours';
  const remplacer = () => {
    const resultat = onRemplacer?.(id);
    onPlaySfx?.(resultat?.ok ? 'select' : 'erreur');
  };

  return (
    <li
      className={`rpg-quests-jour__quete is-${etat}${changeable ? ' has-remplacement' : ''}`}
      style={{ '--q-pct': `${pourcent}%` }}
      data-jouer-quete={id}
      data-jouer-quete-etat={etat}
    >
      <Jauge
        pct={pourcent}
        progres={progres}
        objectif={quete.objectif}
        libelle={`${quete.titre} (${palierLibelle}) : ${progres} sur ${quete.objectif}`}
        data-jouer-progres={`${progres}/${quete.objectif}`}
      />

      {changeable && (
        <button
          type="button"
          className="rpg-quests-jour__remplacer"
          data-jouer-remplacer={id}
          data-jouer-remplacer-etat={peutRemplacer ? 'disponible' : 'epuise'}
          disabled={!peutRemplacer}
          onClick={remplacer}
          title={peutRemplacer
            ? `Changer cette quête contre une autre du même palier — une seule fois par jour.`
            : 'Vous avez déjà changé une quête aujourd’hui. Recharge à la prochaine fournée.'}
          aria-label={peutRemplacer
            ? `Changer la quête « ${quete.titre} » contre une autre du même palier. Un seul changement par jour.`
            : `Changement du jour déjà utilisé pour « ${quete.titre} ».`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M20.5 12a8.5 8.5 0 1 1-2.49-6.01" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M20.5 3.2V9h-5.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {/* Le coffre et son gain côte à côte : la récompense est le second
          point focal de la ligne, à droite, en gros. */}
      <div className="rpg-quests-jour__corps">
        <RpgCoffreDore
          etat={reclamee ? 'ouvert' : terminee ? 'pret' : 'encours'}
          montant={quete.recompense}
          gain="droite"
          progres={pourcent}
          onClick={terminee && !reclamee ? reclamer : null}
          title={
            reclamee
              ? `${quete.titre} — coffre ouvert, ${quete.recompense} crédits en bourse.`
              : terminee
                ? `Ouvrir le coffre : +${quete.recompense} crédits`
                : `${quete.titre} (${palierLibelle}) — encore ${reste} pour ouvrir le coffre de ${quete.recompense} crédits.`
          }
          aria-label={`${quete.titre} (${palierLibelle}) — ${libelleCoffre(quete.recompense)}, ${quete.recompense} crédits${terminee && !reclamee ? ', à ouvrir' : ''}`}
          {...(terminee && !reclamee ? { 'data-jouer-reclamer': id } : {})}
        />
      </div>

      {/* L'objectif se lit sous le coffre, sur toute la largeur de la colonne :
          le texte n'est plus serré derrière le dessin. */}
      <div className="rpg-quests-jour__capsule">
        <span className="sr-only">
          {quete.titre} ({palierLibelle}) — +{quete.recompense} crédits :
        </span>
        <p className="rpg-quests-jour__quete-texte">{quete.texte}</p>
        {reclamee ? (
          <p className="rpg-quests-jour__pris" data-jouer-pris>Coffre ouvert</p>
        ) : terminee ? (
          <button type="button" className="rpg-quests-jour__ouvre" onClick={reclamer} aria-label={`Ouvrir le coffre de « ${quete.titre} »`}>Ouvrir&nbsp;!</button>
        ) : (
          <span className="rpg-quests-jour__encore sr-only" data-jouer-reste={reste}>
            {reste === 1 ? 'Encore 1.' : `Encore ${reste}.`}
          </span>
        )}
      </div>
    </li>
  );
}

export default function RpgQuetesDuJour({
  quetes, bonusPaquets = false,
  onReclamerQuete, onRemplacerQuete, onReclamerCachet, onReclamerSemaine, onPlaySfx,
}) {
  const liste = Array.isArray(quetes?.quetes) ? quetes.quetes : [];
  const prises = liste.filter((id) => vueDeLaQuete(quetes, id)?.reclamee).length;
  // Un seul changement par journée, partagé par les trois quêtes.
  const peutRemplacer = remplacementDisponible(quetes);
  const cachetPris = Boolean(quetes?.cachet);
  const cachetPret = cachetDisponible(quetes);
  const semainePrete = cachetDeLaSemaineDisponible(quetes);
  // `semaine` est le drapeau « encaissé ». Sans lui, le coffre violet restait
  // affiché « en cours » une fois réclamé : il avait l'air d'attendre encore.
  const semainePrise = Boolean(quetes?.semaine);
  const serie = Math.max(0, Math.floor(Number(quetes?.serie) || 0));
  const joursRestants = joursAvantLeCachetDeLaSemaine(quetes);
  const aReclamer = quetesAReclamer(quetes).length;
  const pctCycle = liste.length > 0 ? Math.round((prises / liste.length) * 100) : 0;
  const pctSerie = Math.min(100, Math.round((serie / JOURS_DE_LA_SERIE) * 100));

  return (
    <aside className="rpg-quests-jour" aria-labelledby="jouer-quetes-titre" data-jouer-quetes={liste.length}>
      <h3 id="jouer-quetes-titre" className="sr-only">
        Quêtes du jour{aReclamer > 0 ? ` (${aReclamer} à encaisser)` : ''}
      </h3>

      <div className="rpg-quests-jour__rail">
        {liste.length > 0 ? (
          <ul className="rpg-quests-jour__liste">
            {liste.map((id) => (
              <LigneQuete
                key={id}
                id={id}
                etatQuetes={quetes}
                onReclamer={onReclamerQuete}
                onRemplacer={onRemplacerQuete}
                peutRemplacer={peutRemplacer}
                onPlaySfx={onPlaySfx}
              />
            ))}
          </ul>
        ) : (
          <p className="rpg-quests-jour__vide">
            Le marchand prépare les quêtes du jour — elles s’ouvrent dès le premier duel.
          </p>
        )}

        <div className="rpg-quests-jour__jalons">
          {/* Jalon 4 : le Cachet du cycle, payé quand les 3 quêtes sont réclamées. */}
          <div
            className={`rpg-quests-jour__cachet${cachetPret ? ' is-pret' : ''}${cachetPris ? ' is-pris' : ''}`}
            style={{ '--q-pct': `${pctCycle}%` }}
            data-jouer-cachet={cachetPris ? 'pris' : cachetPret ? 'disponible' : 'attente'}
          >
            <Jauge
              pct={pctCycle}
              progres={prises}
              objectif={liste.length}
              libelle={`Cachet du cycle : ${prises} quête(s) réclamée(s) sur ${liste.length}`}
              data-jouer-compte={`${prises}/${liste.length}`}
            />
            <button type="button" className="rpg-quests-jour__jalon-bouton"
              disabled={!cachetPret} data-jouer-cachet-reclamer={cachetPret ? true : undefined}
              onClick={() => { const gagne = onReclamerCachet?.(); onPlaySfx?.(gagne ? 'select' : 'erreur'); }}>
              Cycle · {cachetPris ? 'encaissé' : cachetPret ? 'Réclamer' : `${prises}/${liste.length}`} · +{GAINS.cachetDuCycle} <RpgCreditIcon />
            </button>
            {bonusPaquets && <small className="rpg-quests-jour__bonus">+ 1 booster offert</small>}
          </div>

          {/* Jalon 5 : la série hebdomadaire et son coffre violet. */}
          <div className="rpg-quests-jour__semaine" style={{ '--q-pct': `${pctSerie}%` }}>
            <Jauge
              pct={pctSerie}
              progres={serie}
              objectif={JOURS_DE_LA_SERIE}
              libelle={
                serieComplete(quetes) || serie === 0
                  ? `${serie} jour(s) d’affilée`
                  : `${serie} jour(s) d’affilée — Cachet de la semaine dans ${joursRestants} jour(s)`
              }
              title={
                serieComplete(quetes) || serie === 0
                  ? `${serie} jour(s) d’affilée`
                  : `${serie} jour(s) d’affilée — Cachet de la semaine dans ${joursRestants} jour(s)`
              }
              data-jouer-serie={serie}
            />

            <button type="button" className="rpg-quests-jour__jalon-bouton"
              disabled={!semainePrete} data-jouer-semaine-reclamer={semainePrete ? true : undefined}
              onClick={() => { const gagne = onReclamerSemaine?.(); onPlaySfx?.(gagne ? 'select' : 'erreur'); }}>
              Semaine · {semainePrise ? 'encaissée' : semainePrete ? 'Réclamer' : `${joursRestants} j`} · +{GAINS.cachetDeLaSemaine} <RpgCreditIcon />
            </button>
            {bonusPaquets && <small className="rpg-quests-jour__bonus">+ 2 boosters offerts</small>}
          </div>
        </div>
      </div>
    </aside>
  );
}
