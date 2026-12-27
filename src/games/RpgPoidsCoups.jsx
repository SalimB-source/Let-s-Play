import { useLayoutEffect, useMemo } from 'react';
import { dureeAnimation } from './rpgAnimations.js';
import { elementVieSorcier } from './rpgCombatClassiqueCinematique.js';
import { CONTACT_POIDS, DUREE_POIDS, dessinerPoids, directionDuCoup, forceDuCoup, preparerPoids, reculDuCoup, tremblementVoisin } from './rpgPoidsCoups.js';
import useToileTable from './useToileTable.js';
import './rpg-poids-coups.css';

/** Les cartes posées, dans le repère de la table. */
function cartesPosees(surface) {
  const cadre = surface.getBoundingClientRect(), k = cadre.width / (surface.clientWidth || cadre.width) || 1;
  return [...surface.querySelectorAll('.rpg-card[data-entity-id]')].map((element) => {
    const r = element.getBoundingClientRect();
    return { id: element.dataset.entityId, element, left: (r.left - cadre.left) / k, top: (r.top - cadre.top) / k, width: r.width / k, height: r.height / k };
  }).filter((c) => c.width && c.height);
}

const REGLAGES = { duree: DUREE_POIDS, pixels: 2.4e6, dessiner: dessinerPoids,
  ouvrir({ impact, surfaceRef }, marge, vue) {
    const cartes = surfaceRef.current ? cartesPosees(surfaceRef.current) : [];
    const decaler = (c) => ({ left: c.left + marge.x, top: c.top + marge.y, width: c.width, height: c.height });
    const modele = cartes[0] ?? { width: 90, height: 118 };
    // Un avatar frappé n'a pas de carte : la fente part de sa jauge, plus courte.
    const coups = impact.impacts.filter((marque) => marque.point).map((marque) => {
      const taille = cartes.some((c) => c.id === marque.id) || !impact.cibleAvatar ? 1 : .8;
      const width = modele.width * taille, height = modele.height * taille;
      return { force: forceDuCoup(marque.montant), boite: decaler({ left: marque.point.x - width / 2, top: marque.point.y - height / 2, width, height }) };
    });
    return { etat: preparerPoids({ id: impact.token, coups, cartes: cartes.map(decaler) }, vue), suivies: [] };
  } };

/**
 * Donne du poids à un coup validé par le moteur : recul de la carte touchée,
 * tremblement des voisines, sol fendu. Les mouvements s'ajoutent à ceux des
 * cartes (`composite: 'add'`) sans jamais les remplacer. N'est pas monté en
 * mouvement réduit.
 */
export default function RpgPoidsCoups({ impact, surfaceRef }) {
  const effet = useMemo(() => ({ impact, surfaceRef }), [impact, surfaceRef]);
  const toileRef = useToileTable(effet, REGLAGES);
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return undefined;
    const cartes = cartesPosees(surface), mouvements = [], legeres = [];
    const jouer = (element, pas, duree, retard = 0) => {
      try {
        mouvements.push(element.animate(pas, { duration: dureeAnimation(duree), delay: dureeAnimation(CONTACT_POIDS + retard), composite: 'add', easing: 'ease-out' }));
      } catch { /* sans animations du navigateur, la fente suffit */ }
    };
    const touchees = new Set(impact.impacts.map((marque) => marque.id));
    for (const marque of impact.impacts) {
      if (!marque.point) continue;
      const force = forceDuCoup(marque.montant), carte = cartes.find((c) => c.id === marque.id);
      const camp = marque.id === 'avatar:sorcier' ? 'ennemi' : marque.id === 'avatar:joueur' ? 'joueur' : null;
      const element = carte?.element ?? (camp ? elementVieSorcier(surface, camp) : null);
      const largeur = carte?.width ?? cartes[0]?.width ?? 90;
      if (element?.animate) jouer(element, reculDuCoup(force, directionDuCoup(marque, impact), largeur / 104), 380 + force * 60);
      // Un coup faible n'emprunte pas l'éclair blanc ni la secousse des gros.
      if (carte && !force) { carte.element.dataset.coupLeger = ''; legeres.push(carte.element); }
      for (const voisine of cartes) {
        if (touchees.has(voisine.id) || !voisine.element.animate) continue;
        const distance = Math.hypot(voisine.left + voisine.width / 2 - marque.point.x, voisine.top + voisine.height / 2 - marque.point.y);
        const secousse = tremblementVoisin(force, distance, largeur, `${impact.token}|${voisine.id}`);
        if (secousse) jouer(voisine.element, secousse.pas, 420, secousse.retard);
      }
    }
    return () => {
      mouvements.forEach((mouvement) => mouvement.cancel());
      legeres.forEach((element) => { delete element.dataset.coupLeger; });
    };
  }, [impact, surfaceRef]);
  return <canvas ref={toileRef} className="rpg-poids-coups" data-force={Math.max(0, ...impact.impacts.map((marque) => forceDuCoup(marque.montant)))} aria-hidden="true" />;
}
