import { largeurEntite } from './rpgEmpreinteBase.js';

/** Cases vides comprises : le balayage garde trois colonnes même si les
 * voisins meurent pendant l'échange. Coordonnées locales de la table. */
export function positionsCasesFauchage(table) {
  if (!table) return [];
  const origine = table.getBoundingClientRect();
  const sx = origine.width ? (table.clientWidth || origine.width) / origine.width : 1;
  const sy = origine.height ? (table.clientHeight || origine.height) / origine.height : 1;
  return ['joueur', 'sorcier'].flatMap((camp) => {
    const classe = camp === 'joueur' ? 'joueur' : 'ennemi';
    return [...table.querySelectorAll(`.rpg-creature-slots--${classe} [data-creature-slot]`)].flatMap((slot) => {
      const index = Number(slot.dataset.creatureSlot) - 1;
      const r = slot.getBoundingClientRect();
      if (!Number.isInteger(index) || index < 0 || index > 7 || !r.width || !r.height) return [];
      return [{ camp, index, left: (r.left - origine.left) * sx, top: (r.top - origine.top) * sy, width: r.width * sx, height: r.height * sy }];
    });
  });
}

/** Un arc par frappe de Fauchage, jamais un arc par victime collatérale.
 * Le journal moteur est sérialisable et l'instantané précède les morts/PvP. */
export function fauchagesCombat(animations, instantane, reduit = false) {
  if (reduit) return [];
  return animations.filter((a) => a.type === 'fauchage').flatMap((a) => {
    const source = instantane.find((p) => p.entityId === a.source?.entiteId);
    const cible = instantane.find((p) => p.entityId === a.cible?.entiteId);
    if (!source || !cible || !source.width || !cible.width) return [];
    const index = a.cible.emplacement;
    const colonne = Number.isInteger(index) ? index % 4 : null;
    const cases = (instantane.casesFauchage ?? []).filter((p) => p.camp === (a.cible.campPose ?? a.cible.cote)
      && Math.floor(p.index / 4) === Math.floor(index / 4) && Math.abs(p.index % 4 - colonne) <= 1);
    // Repli pour les anciens plateaux sans géométrie des cases.
    const pas = cible.width / (largeurEntite(a.cible));
    const left = cases.length ? Math.min(...cases.map((p) => p.left)) : cible.left + cible.width / 2 - pas * 1.5;
    const right = cases.length ? Math.max(...cases.map((p) => p.left + p.width)) : left + pas * 3;
    const top = cases.length ? Math.min(...cases.map((p) => p.top)) : cible.top;
    const height = cases.length ? Math.max(...cases.map((p) => p.top + p.height)) - top : cible.height;
    const victimes = instantane.filter((p) => p.width && !p.isTerrain && p.entityId !== source.entityId
      && p.left + p.width / 2 > left && p.left + p.width / 2 < right && p.top + p.height / 2 > top && p.top + p.height / 2 < top + height);
    const boite = (p) => ({ entityId: p.entityId, left: p.left, top: p.top, width: p.width, height: p.height });
    return [{ id: a.id, source: boite(source), cible: cible.entityId, victimes: (victimes.length ? victimes : [cible]).map(boite), x: left, y: top + height * .15, width: right - left, height: height * .7,
      inverse: source.top + source.height / 2 < cible.top + cible.height / 2 }];
  });
}
