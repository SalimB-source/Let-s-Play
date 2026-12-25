/** Un seul propriétaire de progression : mutations synchrones, sauvegarde atomique.
 *  Pas d'effet de stockage dans un updater React (StrictMode peut les rejouer).
 */
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from '../auth/AuthContext';
import { chargerAcquis, chargerCollectionDistante } from './rpgCollection.js';
import { chargerPortefeuille } from './rpgCredits.js';
import { chargerDecksMaison, chargerSupprimesMaison, fusionnerEtatsSablier } from './rpgDeckBuilder.js';
import { chargerEtatQuetes } from './rpgQuetes.js';
import { chargerEtatSablier, sauverEtatSablier, programmerSauvegardeSablier } from './rpgSablierRemote.js';
import { useStatutSyncSablier } from './useStatutSyncSablier.js';
import {
  RPG_STORY_STORAGE_KEYS,
  abonnerProgressionHistoire,
  chargerProgressionHistoire,
  marquerChoixTour,
  marquerEtageVaincu,
  marquerGardienEntendu,
  marquerSceneConqueteLue,
  normaliserProgressionHistoire,
  reinitialiserProgressionHistoire,
  sauverProgressionHistoire,
} from './rpgStory.js';

function compteSablierActif() {
  try {
    const auth = useContext(AuthContext);
    if (!auth || auth.isDemo) return null;
    return auth.user?.id ?? null;
  } catch {
    return null;
  }
}

function etatLocalComplet(histoire) {
  return {
    decks: chargerDecksMaison(),
    supprimes: chargerSupprimesMaison(),
    collection: chargerCollectionDistante(),
    acquis: chargerAcquis(),
    bourse: chargerPortefeuille(),
    quetes: chargerEtatQuetes(),
    histoire,
  };
}

export function useRpgStory() {
  const compteId = compteSablierActif();
  const [statutSync, setStatutSync] = useStatutSyncSablier(compteId);
  const [progression, setProgression] = useState(chargerProgressionHistoire);
  const progressionRef = useRef(progression);
  const [sauvegardeOk, setSauvegardeOk] = useState(true);

  // Changement de joueur : la progression en mémoire appartenait au précédent.
  // Chaque joueur a sa clé (`:user:<id>`), donc la relecture suffit à repartir
  // sur SA campagne — et l'écriture suivante ne peut plus viser un autre compte.
  useEffect(() => {
    const locale = chargerProgressionHistoire();
    progressionRef.current = locale;
    setProgression(locale);
  }, [compteId]);

  useEffect(() => {
    const synchroniser = (prochaine) => {
      const normalisee = normaliserProgressionHistoire(prochaine ?? chargerProgressionHistoire());
      if (JSON.stringify(normalisee) === JSON.stringify(progressionRef.current)) return;
      progressionRef.current = normalisee;
      setProgression(normalisee);
    };
    const desabonner = abonnerProgressionHistoire(synchroniser);
    const surStorage = (event) => {
      if (!event || !event.key || RPG_STORY_STORAGE_KEYS.includes(event.key)) {
        synchroniser(chargerProgressionHistoire());
      }
    };
    globalThis.window?.addEventListener?.('storage', surStorage);
    return () => {
      desabonner();
      globalThis.window?.removeEventListener?.('storage', surStorage);
    };
  }, []);

  useEffect(() => {
    if (!compteId) {
      setStatutSync('local');
      return undefined;
    }
    let vivant = true;
    setStatutSync('attente');
    (async () => {
      const { state, source } = await chargerEtatSablier(compteId);
      if (!vivant) return;
      if (source === 'unavailable') {
        setStatutSync('horsligne');
        return;
      }
      const fusion = fusionnerEtatsSablier({ local: etatLocalComplet(progressionRef.current), distant: state });
      if (JSON.stringify(fusion.etat.histoire) !== JSON.stringify(progressionRef.current)) {
        progressionRef.current = fusion.etat.histoire;
        sauverProgressionHistoire(fusion.etat.histoire);
        setProgression(fusion.etat.histoire);
      }
      const distantHistoire = normaliserProgressionHistoire(state?.histoire);
      if ((!state && fusion.modifie) || (state && JSON.stringify(fusion.etat.histoire) !== JSON.stringify(distantHistoire))) {
        const enregistre = await sauverEtatSablier(compteId, fusion.etat);
        if (!vivant) return;
        setStatutSync(enregistre ? 'synchronise' : 'horsligne');
      } else {
        setStatutSync('synchronise');
      }
    })();
    return () => { vivant = false; };
  }, [compteId, setStatutSync]);

  const pousserHistoire = useCallback((histoire) => {
    if (!compteId) return;
    const fusion = fusionnerEtatsSablier({ local: etatLocalComplet(histoire) });
    programmerSauvegardeSablier(compteId, { ...fusion.etat, histoire });
  }, [compteId]);

  const modifier = useCallback((operation) => {
    const avant = progressionRef.current;
    const resultat = operation(avant);
    if (resultat === avant) return avant;
    const apres = normaliserProgressionHistoire(resultat);
    progressionRef.current = apres;
    setSauvegardeOk(sauverProgressionHistoire(apres));
    setProgression(apres);
    pousserHistoire(apres);
    return apres;
  }, [pousserHistoire]);

  // Un étage ne modifie que les victoires. L'ancienne campagne est conservée
  // en archive à la migration, mais ne s'avance plus au terme d'un duel.
  const enregistrerVictoire = useCallback((etageId) => modifier((etat) => (
    marquerEtageVaincu(etat, etageId)
  )), [modifier]);

  const enregistrerFragmentConquete = useCallback((sceneId, choixFin = null) => modifier((etat) => (
    marquerSceneConqueteLue(etat, sceneId, choixFin)
  )), [modifier]);

  const enregistrerChoixTour = useCallback((tourId, optionId) => modifier((etat) => (
    marquerChoixTour(etat, tourId, optionId)
  )), [modifier]);

  const enregistrerGardienEntendu = useCallback((etageId) => modifier((etat) => (
    marquerGardienEntendu(etat, etageId)
  )), [modifier]);

  const effacerProgression = useCallback(() => modifier(() => reinitialiserProgressionHistoire()), [modifier]);

  return { progression, progressionRef, sauvegardeOk, statutSync, enregistrerVictoire, enregistrerFragmentConquete, enregistrerChoixTour, enregistrerGardienEntendu, effacerProgression };
}
