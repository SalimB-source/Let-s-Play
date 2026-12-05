import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TableCard } from '../src/games/RpgDuelPage.jsx';
import RpgDecorAnime from '../src/games/RpgDecorAnime.jsx';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { plateauParId } from '../src/games/rpgPlateaux.js';
import '../src/games/rpg-battle.css';

function Fixture() {
  const [id, setId] = useState('village-viking');
  const [formation, setFormation] = useState(false);
  const [cote, setCote] = useState('entier');
  const [reduit, setReduit] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [clics, setClics] = useState(0);
  const [frontiere, setFrontiere] = useState(50);
  return <main className={`rpg-battle${reduit ? ' is-reduced' : ''}`} style={{ display: 'block', minHeight: '100vh', padding: 0, margin: 0, color: '#fff0cf', background: '#15131b' }}>
    <header style={{ padding: 10, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      <label>Plateau <select id="plateau" value={id} onChange={e => setId(e.target.value)}>
        {Object.keys(RPG_DECORS_ANIMES).map(id => <option key={id} value={id}>{plateauParId(id).nom}</option>)}
      </select></label>
      <label>Territoire <select id="cote" value={cote} onChange={e => setCote(e.target.value)}>
        {['entier', 'joueur', 'adverse'].map(c => <option key={c}>{c}</option>)}
      </select></label>
      <label>Frontière <input id="frontiere" type="number" min="0" max="100" value={frontiere} onChange={e => setFrontiere(Number(e.target.value))} style={{ width: 48 }} /></label>
      <button id="reduit" onClick={() => setReduit(!reduit)}>Mouvement réduit</button>
      <button id="formation" onClick={() => setFormation(!formation)}>Formation de 12 créatures</button>
      <button id="portrait" onClick={() => setPortrait(!portrait)}>Cadrage portrait</button>
    </header>
    <div id="board" style={{ position: 'relative', isolation: 'isolate', width: '100%', aspectRatio: portrait ? '3/4' : '3/2', '--rpg-frontiere': `${frontiere}%`, background: `url(/${plateauParId(id).fichier}) center / cover` }}>
      <RpgDecorAnime key={id + cote} plateau={id} cote={cote} />
      <style>{`.fixture-formation .rpg-card { width:100%; height:auto; min-width:0; max-height:100%; }`}</style>
      {formation && <div className="fixture-formation" data-formation-viking style={{ position:'absolute',left:'18%',top:'26%',width:'64%',height:'48%',display:'grid',gridTemplateColumns:'repeat(6,minmax(0,1fr))',gridTemplateRows:'repeat(2,minmax(0,1fr))',gap:'2%' }}>
        {Array.from({length:12},(_,i) => <TableCard key={i} cote={i < 6 ? 'ennemi' : 'joueur'} onClick={() => setClics(clics+1)} entite={{id:`temoin-${i}`,carteId:'chien-du-guet',name:'Chien du guet',atk:2,def:2,pv:2,pvMax:2}} />)}
      </div>}
      <button hidden={formation} id="carte" onClick={() => setClics(clics + 1)} style={{ position: 'absolute', top: '42%', left: '43%', width: '14%', height: '16%', border: '2px solid #ae8e4c', background: '#19151ee8', color: '#fff0cf', borderRadius: 6 }}>Carte témoin <span id="clics">{clics}</span></button>
    </div>
    <p style={{ padding: 12 }}>Aperçu technique : 17 décors renouvelés et animés, exportés en 4K. Village Viking corrigé : vue verticale et place centrale élargie.</p>
  </main>;
}
createRoot(document.getElementById('root')).render(<Fixture />);
