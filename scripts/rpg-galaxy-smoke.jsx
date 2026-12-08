// Banc isolé : vraie page de duel, sans authentification ni données de compte.
import React from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
createRoot(document.getElementById('root')).render(<RpgDuelPage rng={() => .425} />);
