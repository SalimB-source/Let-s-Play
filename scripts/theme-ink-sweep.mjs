/**
 * Génère la section « encre claire → encre sombre » de src/theme.css.
 *
 * Environ 200 règles du site posent une encre claire (blanc, blanc bleuté,
 * jaune de marque) parce qu'elles ont été écrites pour un fond noir. En thème
 * clair, elles doivent basculer sur une encre sombre. Cette liste est
 * mécanique : elle évite d'en oublier, et se régénère quand le site évolue.
 *
 *   node scripts/theme-ink-sweep.mjs                 # rapport (thème clair)
 *   node scripts/theme-ink-sweep.mjs --write         # réécrit le bloc dans theme.css
 *   node scripts/theme-ink-sweep.mjs --theme=vice --write
 *                                                    # réécrit le bloc équivalent dans vice.css
 *
 * `vice` est lui aussi une peau CLAIRE depuis la bascule en « rose bonbon » :
 * il a exactement le même problème d'encres claires héritées, et le même
 * besoin mécanique. Le balayage y écrit dans le marqueur `#region encre-claire`
 * de src/theme/vice.css, avec les jetons de la peau (`--vice-ink`…).
 *
 * Les contextes qui gardent leur encre claire (médias, bandeaux de marque,
 * pastilles colorées) sont exclus ici et traités à la main dans la section
 * « Médias » de theme.css, qui reste la référence pour ces cas.
 */
import postcss from 'postcss';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'src';
const argTheme = (process.argv.find((a) => a.startsWith('--theme=')) || '--theme=light').split('=')[1];
const isVice = argTheme === 'vice';
const THEME = isVice ? path.join(SRC, 'theme', 'vice.css') : path.join(SRC, 'theme.css');
const PREFIX = isVice ? "[data-theme='vice']" : "[data-theme='light']";
const START = isVice
  ? '/* #region encre-claire — généré par scripts/theme-ink-sweep.mjs --theme=vice */'
  : '/* #region encre-claire — généré par scripts/theme-ink-sweep.mjs */';
const END = '/* #endregion encre-claire */';

const write = process.argv.includes('--write');

/* Contextes qui conservent leur encre claire en thème clair :
   - médias : le texte est posé sur une image ou un lecteur vidéo ;
   - bandeaux de marque : le ticker et l'appel final deviennent des aplats
     saturés, l'encre claire y reste juste ;
   - pastilles colorées : fond de marque plein, l'encre claire est le sujet.
   - appels (motif `calls-`) : l'overlay d'appel est un ÉCRAN — sombre dans
     les deux thèmes (règle « les médias restent sombres », section 8 de
     theme.css). Ses encres sont posées en dur dans src/messages/calls.css et
     ne doivent PAS basculer en encre sombre en thème clair. (Seule le
     `.calls-notice`, surface d'interface, suit le thème — elle n'y pose que
     des jetons, donc rien à exclure de plus.)
   - jeu « Le Sablier » (motif `.rpg-`) : menu, mode Histoire et duel
     sont un ÉCRAN de jeu, sombre dans les deux thèmes (key art, table de bois,
     voiles noirs). Ses encres claires sont posées en dur dans src/games/rpg-*.css
     et ses jetons sont réancrés sur `.rpg-battle` (rpg-battle.css) : les basculer
     en encre sombre rendrait les textes de l'écran invisibles en thème clair. */
/* NB : `\\.play\\b` vise le bouton lecture, pas `.player-*` (page profil) ;
   `\\.hero\\b` vise le héros photo, pas `.arena-hero` ni `.quiz-rank-hero-*`. */
const KEEP = new RegExp([
  '\\.hero\\b', 'video-modal', 'live-player', 'live-offline', 'page-hero-visual',
  'video-image', 'latest-test-image', 'news-carousel-image', 'reel-', 'insta-',
  'dossier-feature-card-media', 'article-cover', 'score-badge',
  // légende et loupe posées sur une capture, flèches de la visionneuse posées
  // sur le visuel agrandi : encre claire dans les deux thèmes. L'en-tête et
  // le pied de la visionneuse, eux, sont des surfaces et suivent le thème.
  'article-gallery-item figcaption', 'article-gallery-zoom', 'article-lightbox-nav',
  // chiffre « 01 / 02 » posé sur la photo des cartes du hub Actus
  'news-hub-card-num',
  'featured-dossier-badge', 'social-slide-overlay', 'video-thumb-fallback',
  'button-ghost', 'ticker', 'cta', 'partner-mark-badge', 'messages-bubble.is-mine',
  'delete-account-confirm', 'nav-register', 'filter.active', '\\.play\\b',
  'button-yellow', 'awaited-band',
  // libellé du bouton lecture posé SUR une vidéo (portraits Dz Game Dev) :
  // la fenêtre vidéo reste un écran sombre, son jaune de marque aussi.
  'dzdev-video-play',
  // pastilles de statut pleines : le fond saturé porte l'encre claire
  'sentiment', 'article-views-inline',
  // appels vocaux/vidéo : écran, sombre dans les deux thèmes
  'calls-',
  // jeu de cartes « Le Sablier » : écran, sombre dans les deux thèmes
  '\\.rpg-',
  // Community hero cards and the create-group modal are deliberate dark
  // stages in both themes; their white ink must not be swept onto a light page.
  'community-hero', 'community-feature-', 'community-modal', 'community-field',
  'community-avatar', 'community-form-error',
].join('|'));

/* Encres de statut, lisibles sur noir mais pas sur blanc (le rouge clair
   #ff8c9d tombe à 2,2:1). Seules les déclarations `color` sont concernées :
   les mêmes teintes servent de remplissage (pastilles, points de présence) et
   doivent y rester vives. */
/* Jetons d'arrivée : la peau vice écrit en encre prune, pas en encre bleue. */
const INK_VAR = isVice ? 'var(--vice-ink)' : 'var(--ink)';
const MUTED_VAR = isVice ? 'var(--vice-muted)' : 'var(--muted)';
const YELLOW_VAR = isVice ? 'var(--vice-lemon-ink)' : 'var(--yellow-ink)';
const FADED_RGBA = isVice ? 'rgba(43,10,36,.05)' : 'rgba(20,18,50,.05)';

const STATUS_INK = new Map([
  [isVice ? 'var(--vice-danger)' : 'var(--danger)', /#(?:ff8c9d|fb7185|fca5a5|fecdd3|ffb4be|ff8f8f|ff6b6b|ff5c5c|ff4d5a|ff3d4f|f87171|dc2626)\b/i],
  [isVice ? 'var(--vice-ok)' : 'var(--ok)', /#(?:10b981|34d399|16a34a)\b/i],
  [isVice ? 'var(--vice-warn)' : '#b45309', /#(?:ff8a4c|f97316|eab308)\b/i],
  [isVice ? 'var(--vice-link)' : '#1d4ed8', /#(?:60a5fa|3b82f6)\b/i],
]);

const WHITE_HEX = /#(?:fff|ffffff)\b/;
const WHITE_RGBA = /rgba?\(\s*2[0-9]{2}\s*,\s*2[0-9]{2}\s*,\s*2[0-9]{2}\s*(?:,\s*([\d.]+)\s*)?\)/;
const YELLOW = /var\(--yellow\s*\)/;

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.css') && e.name !== 'theme.css' && e.name !== 'vice.css') files.push(p);
  }
})(SRC);

const ink = [];    // → var(--ink)
const muted = [];  // → var(--muted)   (encres atténuées : corps de texte)
const faded = [];  // → rgba(20,18,50,α) (motifs décoratifs très translucides)
const yellowInk = [];
const statusInk = [];

for (const file of files.sort()) {
  const root = postcss.parse(fs.readFileSync(file, 'utf8'), { from: file });
  root.walkDecls((decl) => {
    if (decl.prop.toLowerCase() !== 'color') return;
    /* Les images-clés (`0%`, `to`) ne sont pas des sélecteurs : les préfixer
       par `[data-theme='vice']` produit un CSS invalide (combinatuer pendant). */
    const at = decl.parent.parent;
    if (at && at.type === 'atrule' && /keyframes$/i.test(at.name)) return;
    const sel = (decl.parent.selector || '').replace(/\s*\n\s*/g, ' ').trim();
    if (!sel || KEEP.test(sel)) return;
    const value = decl.value;
    if (value.includes('color-mix')) return;      // teintes d'accent : traitées à la main
    if (YELLOW.test(value)) { yellowInk.push(sel); return; }
    for (const [replacement, pattern] of STATUS_INK) {
      if (pattern.test(value)) { statusInk.push({ sel, replacement }); return; }
    }
    if (WHITE_HEX.test(value)) { ink.push(sel); return; }
    const m = value.match(WHITE_RGBA);
    if (!m) return;
    const a = m[1] === undefined ? 1 : Number(m[1]);
    if (a >= 0.9) ink.push(sel);
    else if (a >= 0.5) muted.push(sel);
    else faded.push({ sel, a });
  });
}

/* Une règle à plusieurs sélecteurs (`a, b`) donne une entrée par sélecteur :
   sinon seul le premier reçoit le préfixe `[data-theme='light']` et le second
   s'applique aussi au thème sombre. */
const split = (sel) => sel.split(/\s*,\s*/).filter(Boolean);
const uniq = (list) => [...new Set(list.flatMap(split))];
const group = (sel, value, comment) => {
  const lines = uniq(sel).map((s) => `  ${PREFIX} ${s}`);
  if (!lines.length) return '';
  return `\n/* ${comment} */\n${lines.join(',\n')} {\n  color: ${value};\n}\n`;
};

const block =
  START +
  '\n' +
  group(ink, INK_VAR, 'Encres blanches littérales : supposent un fond sombre.') +
  group(muted, MUTED_VAR, 'Encres blanches atténuées : corps de texte et libellés.') +
  group(yellowInk, YELLOW_VAR, 'Jaune de marque en texte : assombri pour rester lisible.') +
  [...new Set(statusInk.map((f) => f.replacement))]
    .map((replacement) => {
      const sels = statusInk.filter((f) => f.replacement === replacement).map((f) => f.sel);
      const lines = uniq(sels).map((x) => `  ${PREFIX} ${x}`);
      return lines.join(',\n') + ` {\n  color: ${replacement};\n}\n`;
    })
    .join('') +
  (faded.length
    ? `\n/* Motifs décoratifs translucides (les seuls dont l'alpha est conservé). */\n` +
      uniq(faded.map((f) => `${f.sel}|${f.a}`))
        .map((k) => {
          const [s, a] = k.split('|');
          return `  ${PREFIX} ${s}`;
        })
        .join(',\n') +
      ` {\n  color: ${FADED_RGBA};\n}\n`
    : '') +
  END;

console.log(`encre pleine : ${uniq(ink).length}`);
console.log(`encre atténuée : ${uniq(muted).length}`);
console.log(`jaune → encre jaune : ${uniq(yellowInk).length}`);
console.log(`encres de statut : ${statusInk.length}`);
console.log(`motifs translucides : ${faded.length}`);

if (write) {
  const css = fs.readFileSync(THEME, 'utf8');
  const from = css.indexOf(START);
  const to = css.indexOf(END);
  if (from < 0 || to < 0) {
    console.error(`Marqueurs absents de ${THEME}`);
    process.exit(1);
  }
  fs.writeFileSync(THEME, css.slice(0, from) + block + css.slice(to + END.length));
  console.log(`\n${THEME} réécrit.`);
}
