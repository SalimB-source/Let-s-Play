/** Renforts réservés aux adversaires des Tours. Les préconstruits et les decks
 * personnels restent inchangés. Une entrée remplace UN exemplaire, dans
 * l'ordre : d'abord les renforts de soutien, puis les figures des hauts étages.
 * Les deux sites, les matériaux d'Ascension et le noyau tribal sont conservés.
 * Données explicites : aucune recomposition aléatoire au lancement d'un duel. */
import { RPG_DECKS_THEMATIQUES } from './rpgDecksThematiques.js';

const renforts = {
  sable: [
    ['guetteur-du-beffroi', 'gardien-viking-du-fjord'],
    ['chevalier-reptile-du-sel', 'eirik-du-premier-serment'],
    ['chien-du-guet', 'lance-de-givre'],
    ['viking-des-neiges', 'valkyrie-au-corbeau'],
    ['girafe-cuirasse-de-sel', 'dame-des-neuf-mondes'],
    ['drakkar-a-tete-de-dragon', 'takouba-de-tin-hinan'],
    ['lion-des-salines', 'tarek'],
    ['guetteur-du-beffroi', 'faucon-du-zenith'],
    ['javelot-du-beffroi', 'traqueuse-du-givre-silencieux'],
  ],
  sources: [
    ['veilleuse-des-citernes', 'volva-soigneuse'],
    ['veilleur-des-citernes', 'valkyrie-au-corbeau'],
    ['viking-des-neiges', 'eirik-du-premier-serment'],
    ['loup-des-neiges', 'sonneur-fele'],
    ['loup-des-neiges', 'yamina'],
    ['veilleur-des-citernes', 'leviathan'],
    ['scalde-des-runes', 'valkyrie-des-glaces'],
    ['tour-des-flots', 'geant-des-banquises'],
    ['viking-des-neiges', 'dame-des-neuf-mondes'],
  ],
  sahir: [
    ['chasseuse-de-braise', 'djinn-de-la-fleche-ardente'],
    ['ghul-des-cendres', 'djinn-des-cendres-vengeresses'],
    ['javelot-du-beffroi', 'takouba-de-tin-hinan'],
    ['ashigaru-des-braises', 'salem'],
    ['gardienne-des-portes-de-sable', 'feriel'],
    ['orc-des-cendres', 'djinn-du-dernier-brasier'],
    ['ashigaru-des-braises', 'oni-de-la-fournaise'],
    ['djinn-de-foudre', 'djinn-de-la-fleche-ardente'],
    ['lame-des-ergs', 'armure-de-cendres'],
  ],
  lionne: [
    ['ashigaru-des-braises', 'ninja-samourai-des-toits'],
    ['hatamoto-des-cendres', 'ninja-samourai-des-toits'],
    ['viking-des-neiges', 'eirik-du-premier-serment'],
    ['hache-de-la-banquise', 'marteau-du-tonnerre'],
    ['guerrier-au-bouclier-rond', 'scalde-des-runes'],
    ['hatamoto-des-cendres', 'tengu-du-mont-ardent'],
    ['ashigaru-des-braises', 'feriel'],
    ['drakkar-a-tete-de-dragon', 'daimyo-du-soleil-rouge'],
    ['chasseuse-de-braise', 'susanoo'],
  ],
  papyrus: [
    ['scarabee-du-natron', 'garde-du-trone-givre'],
    ['scarabee-du-natron', 'pretre-de-la-bouche'],
    ['corbeau-de-givre', 'valkyrie-au-corbeau'],
    ['guetteur-corbeau', 'valkyrie-des-neuf-nuits'],
    ['ouvrier-du-natron', 'gardien-des-sept-sceaux'],
    ['viking-des-neiges', 'dame-des-neuf-mondes'],
    ['viking-des-neiges', 'la-devoreuse'],
    ['chacal-du-seuil', 'passeur-au-masque-de-chacal'],
    ['lecteur-du-dernier-nom', 'valkyrie-des-neuf-nuits'],
  ],
  vikings: [
    ['pilote-de-la-carreira', 'volva-soigneuse'],
    ['pilote-de-la-carreira', 'vipere-de-verre'],
    ['viking-des-neiges', 'maitre-du-marteau'],
    ['viking-des-neiges', 'dame-des-neuf-mondes'],
    ['hache-de-la-banquise', 'marteau-du-tonnerre'],
    ['baton-des-citernes', 'scalde-des-runes'],
    ['drakkar-a-tete-de-dragon', 'pere-des-corbeaux'],
    ['harponneur-des-digues', 'valkyrie-des-glaces'],
    ['vigie-des-glaces', 'dragon-des-profondeurs'],
  ],
  vampires: [
    ['chacal-du-seuil', 'pretre-de-la-bouche'],
    ['porteur-de-la-plume', 'veuve-des-urnes'],
    ['porteur-de-la-plume', 'veuve-des-urnes'],
    ['garde-du-voile', 'bouchra-guerriere-des-cretes'],
    ['garde-du-voile', 'ureus-du-seuil'],
    ['guetteur-du-beffroi', 'faussoyeur-des-dunes'],
    ['eclipse-silencieuse', 'souverain-de-la-lune-noire'],
    ['danseuse-des-ombres-de-dune', 'dame-aux-ailes-d-or'],
    ['sentinelle-des-sables', 'passeur-au-masque-de-chacal'],
    ['sabre-du-croissant-noir', 'takouba-de-tin-hinan'],
    ['ureus-du-seuil', 'la-devoreuse'],
  ],
  corsaires: [
    ['mousse-des-galiotes', 'bouchra-guerriere-des-cretes'],
    ['bakunawa', 'antiphates-roi-des-lestrygons'],
    ['le-chasseur-d-ocracoke', 'leviathan'],
    ['pilote-de-la-carreira', 'bakunawa'],
    ['grappin-d-abordage', 'takouba-de-tin-hinan'],
    ['guetteuse-des-marees', 'yamina'],
    ['mousse-des-galiotes', 'salem'],
    ['guetteuse-des-marees', 'vipere-de-verre'],
    ['pilote-de-la-carreira', 'seigneur-des-machoires'],
  ],
};
export const RPG_RENFORTS_TOURS = Object.freeze(Object.fromEntries(Object.entries(renforts)
  .map(([id, remplacements]) => [id, Object.freeze(remplacements.map(pair => Object.freeze(pair)))])));

/** Le premier étage reste une initiation (un seul renfort). La puissance
 * augmente ensuite la densité de menaces. L'Oubliée, tour terminale, possède
 * six paliers distincts : 6 à 11 renforts, sans cartes secrètes dans les decks. */
export function niveauRenfortEtage(etage, index, tourId) {
  return tourId === 'tour-oubliee' ? 6 + index : 1 + Math.max(0, Math.floor(Number(etage?.puissance) || 0));
}

export function renforcerDeckHistoire(themeId, niveau = 0) {
  const theme = RPG_DECKS_THEMATIQUES.find(t => t.id === themeId);
  if (!theme) throw new Error(`Thème de campagne inconnu : ${themeId}`);
  const cartes = [...theme.cardIds];
  const nombre = Math.max(0, Math.floor(Number(niveau) || 0));
  for (const [retiree, ajoutee] of (RPG_RENFORTS_TOURS[themeId] ?? []).slice(0, nombre)) {
    const place = cartes.indexOf(retiree);
    if (place < 0) throw new Error(`Renfort invalide pour ${themeId} : ${retiree} absente`);
    cartes[place] = ajoutee;
  }
  return Object.freeze(cartes);
}
