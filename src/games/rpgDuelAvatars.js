export const AVATAR_DUEL_REVISION = 'visages-2';
export const AVATAR_DUEL_TAILLE = 384;

/** Visages recadrés depuis les peintures originales (sans détourage).
 * Même carré pour la plaque et ses éclats, sur PC comme sur mobile.
 * Les identifiants inconnus gardent le repli fourni par l’appelant. */
export const RPG_AVATARS_DUEL_IDS = Object.freeze([
  'amani', 'boualem', 'corsaire-barbe-rousse', 'corsaire-mousse',
  'corsaire-negociant', 'corsaire-rais', 'dernier-fennec', 'devoreur',
  'djinn-souk', 'feriel', 'garde-fjord', 'guetteur', 'horloger-zenith',
  'ifrit-ergs', 'mahieddine', 'maitre-hivers', 'marchand', 'meute-neiges',
  'nageuse', 'necro-chacal', 'necro-devoreuse', 'necro-ouvrier',
  'necro-peseuse', 'pecheur', 'puisatier', 'reine-etals', 'salem',
  'samurai-ashigaru', 'samurai-daimyo', 'samurai-kenshi', 'samurai-ronin',
  'scribe', 'sonneur', 'tarek', 'valkyrie-fjord', 'yamina',
  'sylve-eclaireuse', 'sylve-gardiennes', 'sylve-ancien',
  'canopee-meute', 'canopee-chasse', 'canopee-tyran',
  'sous-bois-troupeau', 'sous-bois-rempart', 'sous-bois-roi',
]);

export function visageDuelRelative(id) {
  return RPG_AVATARS_DUEL_IDS.includes(id) ? `sablier-story/visages/${id}.webp` : null;
}

export function avatarDuel(id, baseUrl = '/') {
  const relative = visageDuelRelative(id);
  return relative ? `${baseUrl}${relative}?v=${AVATAR_DUEL_REVISION}` : null;
}
