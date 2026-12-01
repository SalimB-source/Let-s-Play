import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TableCard } from '../src/games/RpgDuelPage.jsx';
import RpgTutorialOverlay from '../src/games/RpgTutorialOverlay.jsx';

function Fixture() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [kind, setKind] = useState('action');
  const [other, setOther] = useState(0);
  const entite = { id: 'scalde-1', carteId: 'scalde-des-runes', name: 'Scalde des runes', atk: 2, pv: 3, pvMax: 3, ready: true };
  const step = { id: kind, kind, target: '.card-row--equipe .rpg-card[data-card-id="scalde-des-runes"]', title: 'Activez le Festin', text: 'Choisissez la capacité de la créature.', eyebrow: 'CAPACITÉ', side: 'top' };
  return <div className="rpg-battle">
    <button id="other" onClick={() => setOther(other + 1)} style={{ position: 'fixed', left: 2, top: 2 }}>Hors cible {other}</button>
    <button id="info" onClick={() => { setOpen(false); setKind('info'); }} style={{ position: 'fixed', right: 2, bottom: 2 }}>Info</button>
    <div className="card-table" style={{ position: 'fixed', inset: 0 }}><div className="card-row card-row--equipe" style={{ position: 'absolute', left: '45%', top: '45%', width: 78, height: 110 }}>
      <TableCard entite={entite} cote="joueur" effetMenuOuvert={open} activationDispo onClick={() => setOpen(true)} onActiver={() => { setDone(true); setOpen(false); }} onFermerMenuEffet={() => setOpen(false)} />
    </div></div>
    <output id="result">{done ? 'activé' : 'en attente'}</output>
    <RpgTutorialOverlay key={step.id} step={step} stepIndex={0} totalSteps={1} onClose={() => {}} onNext={() => {}} />
  </div>;
}

createRoot(document.getElementById('root')).render(<Fixture />);
