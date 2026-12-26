import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

test('fiche de victoire : le gardien qui parle est celui qu’on voit, et la suite reste hors du défilement', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Fiche, LigneCredits, VieAdverse } = await vite.ssrLoadModule('/src/games/RpgFicheVictoire.jsx');
    const { gardienDeLEnquete } = await vite.ssrLoadModule('/src/games/rpgEnqueteTours.js');
    const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
    const rendre = (props, ...enfants) => renderToStaticMarkup(React.createElement(Fiche, { titre: 'Étage déblayé !', texte: 'Texte libre', image: 'adversaire.jpg', actions: 'SUITE', ...props }, ...enfants));

    for (const etage of RPG_STORY_TOURS.flatMap((tour) => tour.etages)) {
      const gardien = gardienDeLEnquete(etage.id);
      const html = rendre({ etage });
      assert.equal(html.includes('data-aveu-gardien'), Boolean(gardien), etage.id);
      assert.equal(html.includes('rpg-victoire__gardien'), Boolean(gardien?.personnage), etage.id);
      assert.equal(html.includes('Texte libre'), !gardien, etage.id);
      // Perdre ne livre ni l'aveu ni l'indice : ils se gagnent.
      const defaite = rendre({ etage, defaite: true });
      assert.doesNotMatch(defaite, /data-aveu-gardien|Indice trouvé/, etage.id);
      assert.match(defaite, /Texte libre/, etage.id);
    }

    const libre = rendre({ ascension: { vaincus: 2, total: 5 } }, 'GAINS');
    assert.match(libre, /adversaire\.jpg/);
    assert.match(libre, /2 étages déblayés sur 5/);
    assert.match(libre, /rpg-victoire__corps">.*GAINS<\/div><footer class="rpg-victoire__suite">SUITE<\/footer>$/s);

    assert.doesNotMatch(renderToStaticMarkup(React.createElement(LigneCredits, { libelle: 'Étage rejoué' })), /\+/);
    assert.match(renderToStaticMarkup(React.createElement(LigneCredits, { libelle: 'Butin de la tour', montant: '20', butin: true })), /\+20/);

    const vie = renderToStaticMarkup(React.createElement(VieAdverse, { pv: 9, pvMax: 36 }));
    assert.match(vie, /9 \/ 36 PV/);
    assert.match(vie, /width:25%/);
  } finally { await vite.close(); }
});
