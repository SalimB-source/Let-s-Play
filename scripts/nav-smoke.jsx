/**
 * Entrée SSR utilisée par scripts/nav-check.mjs — `npm run check:nav`.
 * Vérifie le logo, le nouveau menu Actus et les accès de navigation.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n/LanguageContext';
import { AuthProvider } from '../src/auth/AuthContext';
import { AchievementProvider } from '../src/achievements/AchievementContext';
import Layout from '../src/components/Layout';

async function mountAt(path) {
  const node = document.createElement('div');
  document.body.append(node);
  const root = createRoot(node);
  await act(async () => root.render(
    <LanguageProvider>
      <AuthProvider>
        <AchievementProvider>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="*" element={<Layout><div /></Layout>} />
            </Routes>
          </MemoryRouter>
        </AchievementProvider>
      </AuthProvider>
    </LanguageProvider>,
  ));
  return { node, root, unmount: async () => { await act(async () => root.unmount()); node.remove(); } };
}

const click = async (el) => { await act(async () => el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
const pressEscape = async () => {
  await act(async () => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
};
const clickOutside = async () => {
  await act(async () => document.body.dispatchEvent(new window.MouseEvent('mousedown', { bubbles: true })));
};
const submenuLink = (menu, href) => [...menu.querySelectorAll('.nav-submenu a')].find((a) => a.getAttribute('href') === href);

export async function checkNav(assert) {
  const home = await mountAt('/');
  const logo = home.node.querySelector('.nav .brand-logo');
  assert.ok(logo, 'le logo est présent dans la barre');
  assert.equal(logo.getAttribute('width'), '1248', 'le logo déclare sa largeur native');
  assert.equal(logo.getAttribute('height'), '905', 'le logo déclare sa hauteur native');
  assert.equal(logo.getAttribute('src').endsWith('lets-play-logo.png'), true, 'le logo servi est bien le PNG officiel');

  const menu = home.node.querySelector('.nav-item--menu');
  assert.ok(menu, 'Actus est une entrée de menu déroulant');
  assert.equal(menu.querySelector(':scope > a .nav-link-label').textContent, 'Actus', 'le déclencheur s’appelle Actus');
  assert.equal(menu.querySelector(':scope > a').getAttribute('href'), '/actus', 'le déclencheur ouvre la nouvelle page Actus');
  const entries = [...menu.querySelectorAll('.nav-submenu a')];
  assert.deepEqual(
    entries.map((a) => a.getAttribute('href')),
    ['/news', '/reviews', '/dossiers', '/dz-dev'],
    'Actus rassemble News, Tests, Dossiers et Dz Game Dev',
  );
  assert.deepEqual(
    entries.map((a) => a.querySelector('.nav-submenu-label').textContent),
    ['News', 'Tests', 'Dossiers', 'Dz Game Dev'],
    'les intitulés du menu éditorial',
  );
  assert.equal(entries.some((a) => a.querySelector('.nav-submenu-mark, .nav-submenu-desc')), false, 'les liens dropdown affichent uniquement leur intitulé, sans flèche ni texte secondaire');
  assert.equal(home.node.querySelector('.nav-primary > a[href="/reviews"]'), null, 'Tests n’est plus une entrée séparée');
  assert.equal(home.node.querySelector('.nav-primary > a[href="/dossiers"]'), null, 'Dossiers n’est plus une entrée séparée');
  assert.equal(home.node.querySelector('.nav-primary > a[href="/dz-dev"]'), null, 'Dz Game Dev n’est plus une entrée séparée');
  const gamesLink = home.node.querySelector('.nav-primary > a[href="/jeu"] .nav-link-label');
  assert.ok(gamesLink, 'le lien Jeux est visible dans la navigation');
  assert.equal(gamesLink.textContent, 'Jeux', 'le lien de navigation porte le libellé Jeux');
  assert.equal(home.node.querySelector('.nav-primary > a[href="/quizz"]')?.textContent.includes('Quizz'), true, 'Quizz reste un accès indépendant');
  assert.equal(menu.classList.contains('active'), false, 'Actus est au repos sur l’accueil');

  const toggle = menu.querySelector('.nav-submenu-toggle');
  assert.ok(toggle, 'le chevron du menu Actus est présent');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false', 'panneau fermé au départ');
  assert.equal(toggle.getAttribute('aria-controls'), menu.querySelector('.nav-submenu').id, 'le chevron pilote le bon panneau');
  await click(toggle);
  assert.equal(menu.classList.contains('is-open'), true, 'le chevron ouvre le panneau');
  assert.equal(toggle.getAttribute('aria-expanded'), 'true', 'l’ouverture est annoncée aux lecteurs d’écran');
  await pressEscape();
  await act(async () => {});
  assert.equal(menu.classList.contains('is-open'), false, 'Échap referme le panneau');
  await click(toggle);
  await clickOutside();
  await act(async () => {});
  assert.equal(menu.classList.contains('is-open'), false, 'un clic extérieur referme le panneau');

  await act(async () => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })));
  const quickRoutes = [...home.node.querySelectorAll('.cmd-palette-quick a')].map((a) => a.getAttribute('href'));
  for (const route of ['/news', '/reviews', '/dossiers', '/dz-dev']) {
    assert.ok(quickRoutes.includes(route), `la palette conserve l’accès rapide ${route}`);
  }
  await pressEscape();
  await act(async () => {});
  await home.unmount();

  for (const [path, expectedRoute] of [
    ['/actus', null],
    ['/news', '/news'],
    ['/reviews', '/reviews'],
    ['/dossiers', '/dossiers'],
    ['/dz-dev/hicosoft', '/dz-dev'],
  ]) {
    const page = await mountAt(path);
    const activeMenu = page.node.querySelector('.nav-item--menu');
    assert.equal(activeMenu.classList.contains('active'), true, `${path} active le menu Actus`);
    if (expectedRoute) assert.equal(submenuLink(activeMenu, expectedRoute)?.classList.contains('is-current'), true, `${path} marque la rubrique courante`);
    await page.unmount();
  }

  const localizedPage = await mountAt('/community');
  const localizedNav = localizedPage.node.querySelector('.nav-primary');
  const communityLink = localizedNav.querySelector('a.active');
  const indicator = localizedNav.querySelector('.nav-pill-indicator');
  assert.equal(communityLink?.querySelector('.nav-link-label')?.textContent, 'Communauté', 'la page communauté est active en français');
  // jsdom ne calcule pas la mise en page : ces rectangles simulés font varier
  // la position de l’onglet quand son libellé est traduit, comme dans le navigateur.
  localizedNav.getBoundingClientRect = () => ({ left: 100, width: 500 });
  communityLink.getBoundingClientRect = () => {
    const label = communityLink.querySelector('.nav-link-label').textContent;
    const left = label === 'Community' ? 310 : 225;
    return { left, width: label === 'Community' ? 92 : 112 };
  };
  await act(async () => window.dispatchEvent(new window.Event('resize')));
  assert.equal(indicator.style.left, '125px', 'la pastille s’aligne sous le lien français actif');
  assert.equal(indicator.style.width, '112px', 'la pastille prend la largeur du lien français');

  await click(localizedPage.node.querySelector('.lang-switch-button'));
  const englishOption = [...localizedPage.node.querySelectorAll('.lang-switch-option')]
    .find((option) => option.querySelector('.lang-switch-code')?.textContent === 'EN');
  assert.ok(englishOption, 'le sélecteur propose l’anglais');
  await click(englishOption);
  assert.equal(communityLink.querySelector('.nav-link-label').textContent, 'Community', 'le libellé actif est traduit en anglais');
  assert.equal(indicator.style.left, '210px', 'la pastille suit le lien après le chargement du dictionnaire');
  assert.equal(indicator.style.width, '92px', 'la pastille adopte aussi sa nouvelle largeur');
  await localizedPage.unmount();

  for (const path of ['/jeu', '/jeux', '/jeux-video', '/lets-play']) {
    const games = await mountAt(path);
    assert.equal(games.node.querySelector('.nav-item--menu').classList.contains('active'), false, `Actus reste éteint dans Jeux (${path})`);
    assert.equal(games.node.querySelector('.nav-primary > a[href="/jeu"]')?.classList.contains('active'), true, `Jeux est actif sur ${path}`);
    await games.unmount();
  }
}
