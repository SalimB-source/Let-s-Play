import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseSync } from 'vite';
import { selectLatestPublishedNews } from '../../src/news/daily/selectLatestNews.js';

const VIRTUAL_ID = 'virtual:latest-published-news';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const DAILY_IMPORT = /^\.\.\/news\/daily\/(\d{4}-\d{2}-\d{2}(?:-[a-z-]+)?)(?:\.js)?$/;
const DAILY_FILE = /^\d{4}-\d{2}-\d{2}(?:-[a-z-]+)?\.js$/;
// Lots d'actus hors édition quotidienne (rubrique esports) : leurs clés sont
// publiées, mais elles ne concourent jamais à « l'édition du jour ».
const EXTRA_IMPORT = /^\.\.\/news\/esports\/([a-z0-9-]+)(?:\.js)?$/;

/**
 * CurrentNews est la source de vérité des routes publiées : une édition est
 * utilisable seulement si son export dailyStories est importé ET inséré dans
 * l'objet `stories`. Lire l'AST plutôt que chercher du texte ignore les imports
 * inutilisés et ne dépend ni des commentaires ni du formatage du fichier.
 */
export function publishedRegistrationSteps(source) {
  const { program, errors } = parseSync('CurrentNews.jsx', source, {});
  if (errors.length) throw new Error('Impossible de lire le registre CurrentNews.');
  const imports = new Map();
  for (const statement of program.body) {
    if (statement.type !== 'ImportDeclaration') continue;
    const match = DAILY_IMPORT.exec(statement.source.value);
    const extra = !match && EXTRA_IMPORT.exec(statement.source.value);
    if (!match && !extra) continue;
    for (const specifier of statement.specifiers) {
      if (specifier.type === 'ImportSpecifier' && specifier.imported.name === 'dailyStories') {
        imports.set(specifier.local.name, match ? match[1] : { extra: extra[1] });
      }
    }
  }
  const declaration = program.body
    .filter((statement) => statement.type === 'VariableDeclaration')
    .flatMap((statement) => statement.declarations)
    .find((item) => item.id.type === 'Identifier' && item.id.name === 'stories');
  if (declaration?.init?.type !== 'ObjectExpression') {
    throw new Error('Le registre stories de CurrentNews doit rester un objet explicite.');
  }

  const steps = declaration.init.properties.map((property) => {
    if (property.type === 'SpreadElement') {
      const name = property.argument.type === 'Identifier' && imports.get(property.argument.name);
      if (!name) throw new Error('Spread inconnu dans CurrentNews : adapter le registre des actus publiées.');
      if (typeof name === 'object') return { kind: 'extra', name: name.extra };
      return { kind: 'edition', name };
    }
    if (property.type === 'Property' && !property.computed) {
      const key = property.key.type === 'Identifier' ? property.key.name : property.key.value;
      if (typeof key === 'string') return { kind: 'inline', key };
    }
    throw new Error('Clé dynamique dans CurrentNews : adapter le registre des actus publiées.');
  });
  if (!steps.some((step) => step.kind === 'edition')) {
    throw new Error('Aucune édition quotidienne enregistrée dans CurrentNews.');
  }
  // CurrentNews ajoute aussi des alias après la déclaration initiale. Si une
  // clé est réaffectée, la carte ne doit pas prétendre ouvrir l'édition écrasée.
  for (const statement of program.body) {
    const assignment = statement.type === 'ExpressionStatement' && statement.expression;
    const target = assignment?.type === 'AssignmentExpression' && assignment.left;
    if (target?.type !== 'MemberExpression' || target.object.type !== 'Identifier' || target.object.name !== 'stories') continue;
    const key = !target.computed && target.property.type === 'Identifier'
      ? target.property.name
      : target.property.type === 'Literal' ? target.property.value : null;
    if (typeof key !== 'string') throw new Error('Affectation dynamique dans CurrentNews : adapter le registre des actus publiées.');
    steps.push({ kind: 'inline', key });
  }
  return steps;
}

/** Résout la une au build/dev ; seuls les champs de carte sont envoyés au site. */
export async function resolvePublishedDailyNews(root, watchFile = () => {}) {
  const page = path.join(root, 'src/pages/CurrentNews.jsx');
  const dailyDir = path.join(root, 'src/news/daily');
  watchFile(page);
  const steps = publishedRegistrationSteps(await fs.readFile(page, 'utf8'));
  const names = steps.filter((step) => step.kind === 'edition').map((step) => step.name);
  const loaders = {};
  for (const name of new Set(names)) {
    const file = path.join(dailyDir, `${name}.js`);
    watchFile(file);
    const { mtimeMs } = await fs.stat(file);
    // Une édition modifiée dans le serveur de développement doit être relue,
    // et non rester dans le cache ESM de Node.
    loaders[`./${name}.js`] = () => import(`${pathToFileURL(file).href}?v=${mtimeMs}`);
  }

  // Respecter l'ordre réel des spreads et des objets inscrits à la main : une
  // clé écrasée plus loin ne doit jamais pointer vers un autre article.
  const owners = new Map();
  for (const step of steps) {
    if (step.kind === 'inline') {
      owners.set(step.key, null);
    } else if (step.kind === 'extra') {
      const file = path.join(root, 'src/news/esports', `${step.name}.js`);
      watchFile(file);
      const batch = await import(pathToFileURL(file).href);
      for (const key of Object.keys(batch.dailyStories || {})) owners.set(key, null);
    } else {
      const edition = await loaders[`./${step.name}.js`]();
      for (const key of Object.keys(edition.dailyStories || {})) owners.set(key, step.name);
    }
  }
  return selectLatestPublishedNews(names, loaders, (name, key) => owners.get(key) === name);
}

/** Module virtuel léger, recalculé à chaque publication et changement en dev. */
export function latestPublishedNewsPlugin() {
  let root;
  return {
    name: 'latest-published-news',
    configResolved(config) { root = config.root; },
    resolveId(id) { return id === VIRTUAL_ID ? RESOLVED_ID : null; },
    async load(id) {
      if (id !== RESOLVED_ID) return null;
      const latest = await resolvePublishedDailyNews(root, (file) => this.addWatchFile(file));
      return `export const latestPublishedNews = ${JSON.stringify(latest)};`;
    },
    handleHotUpdate({ file, server }) {
      const page = path.join(root, 'src/pages/CurrentNews.jsx');
      const dailyDir = path.join(root, 'src/news/daily');
      if (file !== page && !(path.dirname(file) === dailyDir && DAILY_FILE.test(path.basename(file)))) return;
      const virtualModule = server.moduleGraph.getModuleById(RESOLVED_ID);
      if (!virtualModule) return;
      server.moduleGraph.invalidateModule(virtualModule);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}
