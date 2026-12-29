/** La publication PC ne doit jamais laisser les joueurs sans `latest.yml`. */
import assert from 'node:assert/strict';
import test from 'node:test';

import { ATTENTE, ordonner, perimes, publier } from '../scripts/desktop-release.mjs';

const JEU = 'le-sablier-de-bab-el';
const fichiersDe = (v) => [
  'latest.yml', `${JEU}-setup.exe`, `${JEU}-portable.exe`,
  `${JEU}-${v}-setup.exe`, `${JEU}-${v}-setup.exe.blockmap`, `${JEU}-${v}-portable.exe`,
];

/** Une Release en mémoire. `contenu` d'un fichier = la version qui l'a envoyé. */
function releaseFactice(existante, { refuser } = {}) {
  let id = 0;
  const assets = new Map();
  const ajouter = (name, contenu) => { id += 1; assets.set(id, { id, name, contenu }); };
  for (const [name, contenu] of existante || []) ajouter(name, contenu);
  const etat = { existe: Boolean(existante), version: '', journal: [] };
  const lire = (nom) => [...assets.values()].find((a) => a.name === nom)?.contenu;
  const noter = (action) => etat.journal.push({ action, latest: lire('latest.yml'), noms: [...assets.values()].map((a) => a.name) });
  const client = {
    trouver: () => (etat.existe ? { id: 1 } : null),
    creer(fichiers) { etat.existe = true; for (const f of fichiers) ajouter(f, etat.version); },
    lister: () => [...assets.values()],
    envoyer(chemin, nom) { ajouter(nom, etat.version); noter('envoyer'); },
    renommer(cle, nom) {
      if (refuser?.(assets.get(cle).name, nom)) throw new Error('refusé');
      assert.equal(lire(nom), undefined, `GitHub refuse deux fichiers du même nom : ${nom}`);
      assets.get(cle).name = nom;
      noter('renommer');
    },
    supprimer(cle) { assets.delete(cle); noter('supprimer'); },
    decrire() { noter('decrire'); },
  };
  const lancer = (version) => {
    etat.version = version;
    publier({ client, fichiers: fichiersDe(version), fichier: JEU, version, titre: 't', notes: 'n' });
  };
  return { lancer, lire, etat, noms: () => [...assets.values()].map((a) => a.name).sort() };
}
const publiee = (v) => fichiersDe(v).map((nom) => [nom, v]);

test('première publication : la Release est créée', () => {
  const r = releaseFactice(null);
  r.lancer('1.0.1');
  assert.deepEqual(r.noms(), fichiersDe('1.0.1').sort());
});

test('l’ancienne version reste servie pendant tout l’envoi, et latest.yml n’annonce que du présent', () => {
  const r = releaseFactice(publiee('1.0.9'));
  r.lancer('1.0.10');
  for (const { action, latest, noms } of r.etat.journal) {
    if (action === 'envoyer') assert.equal(latest, '1.0.9');
    if (latest) assert.ok(noms.includes(`${JEU}-${latest}-setup.exe`), `v${latest} annoncée sans son installeur`);
  }
  // Un seul renommage sépare l'ancien latest.yml du nouveau.
  assert.equal(r.etat.journal.filter((e) => !e.latest).length, 1);
  for (const nom of fichiersDe('1.0.10')) assert.equal(r.lire(nom), '1.0.10');
});

test('le pack hors ligne survit, les vieilles versions partent, les récentes restent', () => {
  const r = releaseFactice([...publiee('1.0.8'), ['sablier-pack-hors-ligne.zip', 'pack']]);
  for (const v of ['1.0.9', '1.0.10', '1.0.11']) r.lancer(v);
  assert.equal(r.lire('sablier-pack-hors-ligne.zip'), 'pack');
  assert.equal(r.lire(`${JEU}-1.0.8-setup.exe`), undefined);
  assert.equal(r.lire(`${JEU}-1.0.9-setup.exe`), '1.0.9');
  assert.equal(r.noms().filter((n) => /^(attente|remplace)-/.test(n)).length, 0);
});

test('un renommage refusé remet l’ancien latest.yml, l’ancienne version reste servie', () => {
  const r = releaseFactice(publiee('1.0.9'), { refuser: (de, vers) => de === `${ATTENTE}latest.yml` && vers === 'latest.yml' });
  assert.throws(() => r.lancer('1.0.10'), /refusé/);
  assert.equal(r.lire('latest.yml'), '1.0.9');
  assert.equal(r.lire(`${JEU}-1.0.9-setup.exe`), '1.0.9');
});

test('ordre de mise en place et tri numérique des versions', () => {
  const ordre = ordonner(fichiersDe('1.0.10'), '1.0.10');
  assert.equal(ordre.at(-1), 'latest.yml');
  assert.ok(ordre.slice(0, 3).every((n) => n.includes('1.0.10')));
  assert.deepEqual(perimes([`${JEU}-1.0.9-setup.exe`, `${JEU}-1.0.10-setup.exe`, `${JEU}-setup.exe`], JEU, 1), [`${JEU}-1.0.9-setup.exe`]);
});
