import { portraitHistoire } from './rpgStoryCast.js';

/** Illustrations originales des personnages du duel : jamais les têtes
 * détourées ni les vignettes recadrées du profil. Le registre explicite
 * conserve les identités existantes et rejette les identifiants inconnus. */
export const RPG_AVATARS_DUEL_IDS = Object.freeze([
  'amani', 'boualem', 'corsaire-barbe-rousse', 'corsaire-mousse',
  'corsaire-negociant', 'corsaire-rais', 'dernier-fennec', 'devoreur',
  'djinn-souk', 'feriel', 'garde-fjord', 'guetteur', 'horloger-zenith',
  'ifrit-ergs', 'mahieddine', 'maitre-hivers', 'marchand', 'meute-neiges',
  'nageuse', 'necro-chacal', 'necro-devoreuse', 'necro-ouvrier',
  'necro-peseuse', 'pecheur', 'puisatier', 'reine-etals', 'salem',
  'samurai-ashigaru', 'samurai-daimyo', 'samurai-kenshi', 'samurai-ronin',
  'scribe', 'sonneur', 'tarek', 'valkyrie-fjord', 'yamina',
]);

export function avatarDuel(id, baseUrl = '/', cardArt = null) {
  if (!RPG_AVATARS_DUEL_IDS.includes(id)) return null;
  return portraitHistoire(id, baseUrl, cardArt);
}
