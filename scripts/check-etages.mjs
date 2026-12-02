import { tousLesEtages, RPG_STORY_DECKS } from '../src/games/rpgStoryTours.js';

const etages = tousLesEtages();
console.log('Nombre d\'etages :', etages.length);
let problemes = 0;
for (const { tour, etage, index } of etages) {
  if (!etage.id) { console.log('Etage sans id : tour', tour.id, 'index', index); problemes++; }
  if (!etage.deck) { console.log('Etage', etage.id, 'sans deck :', JSON.stringify(etage)); problemes++; }
  else if (!RPG_STORY_DECKS[etage.deck]) { console.log('Etage', etage.id, 'deck introuvable :', etage.deck); problemes++; }
  if (etage.atouts) console.log('Etage', etage.id, 'atouts :', JSON.stringify(etage.atouts));
}
console.log('Decks definis :', Object.keys(RPG_STORY_DECKS).length);
console.log(problemes === 0 ? 'Aucun probleme detecte' : problemes + ' probleme(s)');
