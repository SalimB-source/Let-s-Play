/** Minuteries de jeu suspendables, sans perdre le temps restant. */
export function creerMinuteriesPause({ maintenant = () => Date.now(), programmer = setTimeout, annuler = clearTimeout } = {}) {
  const taches = new Set();
  let pause = false;
  const armer = (tache) => {
    tache.depart = maintenant();
    tache.id = programmer(() => {
      taches.delete(tache);
      tache.fn();
    }, tache.reste);
  };
  return {
    ajouter(fn, delai) {
      const tache = { fn, reste: Math.max(0, delai), id: null, depart: 0 };
      taches.add(tache);
      if (!pause) armer(tache);
    },
    suspendre(valeur) {
      if (pause === valeur) return;
      pause = valeur;
      for (const tache of taches) {
        if (pause) {
          annuler(tache.id);
          tache.reste = Math.max(0, tache.reste - (maintenant() - tache.depart));
          tache.id = null;
        } else armer(tache);
      }
    },
    vider() {
      for (const tache of taches) if (tache.id !== null) annuler(tache.id);
      taches.clear();
    },
  };
}
