// Banc isolé sans compte : mêmes composants et mêmes scènes que le vrai duel.
import React from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import RpgTableScene3D from '../src/games/RpgTableScene3D.jsx';
import { plateauParId } from '../src/games/rpgPlateaux.js';
const plateau = plateauParId(new URLSearchParams(location.search).get('modele'));
createRoot(document.getElementById('root')).render(plateau
  ? <div style={{ position: 'fixed', inset: 0, isolation: 'isolate', backgroundImage: `url(${import.meta.env.BASE_URL}${plateau.fichier})`, backgroundSize: 'cover' }}><RpgTableScene3D plateau={plateau} /></div>
  : <RpgDuelPage rng={() => .425} />);
