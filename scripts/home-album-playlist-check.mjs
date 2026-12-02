import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Link, Routes, Route } from 'react-router-dom';

execFileSync('npx', ['vite', 'build', '--ssr', 'scripts/home-album-playlist-smoke.jsx', '--outDir', 'node_modules/.cache/home-album-playlist', '--emptyOutDir', '--logLevel', 'error'], { stdio: 'inherit' });
const { HomeAlbumPlaylist, AlbumPlaylistProvider, LanguageContext, translations } = await import('../node_modules/.cache/home-album-playlist/home-album-playlist-smoke.js');
const dom = new JSDOM('<!doctype html><html><body><main id="root"></main></body></html>', { url: 'https://example.test/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.requestAnimationFrame = (callback) => setTimeout(callback, 0);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
dom.window.HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); this.dataset.mode = 'modal'; };
dom.window.HTMLDialogElement.prototype.show = function () { this.setAttribute('open', ''); this.dataset.mode = 'nonmodal'; };
dom.window.HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
const root = createRoot(document.getElementById('root'));
const click = (el) => { assert.ok(el); el.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })); };
const tick = () => new Promise(resolve => setTimeout(resolve, 5));
const app = (lang) => React.createElement(LanguageContext.Provider, { value: { t: translations[lang], lang } },
  React.createElement(MemoryRouter, null,
    React.createElement(AlbumPlaylistProvider, null,
      React.createElement(Routes, null,
        React.createElement(Route, { path: '/', element: React.createElement('div', null, React.createElement(HomeAlbumPlaylist), React.createElement(Link, { to: '/news' }, 'News')) }),
        React.createElement(Route, { path: '/news', element: React.createElement('div', null, 'News page', React.createElement(Link, { to: '/' }, 'Home')) })) )));

for (const [lang, expected] of [['fr', 'Écoute la playlist officielle de GTA 6'], ['en', 'Listen to the official GTA 6 playlist'], ['ar', 'استمع إلى قائمة التشغيل الرسمية لـ GTA 6']]) {
  await act(async () => root.render(app(lang)));
  const trigger = document.querySelector('.home-album-trigger');
  assert.ok(trigger.textContent.includes(expected));
  trigger.focus();
  await act(async () => click(trigger));
  const dialog = document.querySelector('dialog[open]');
  const iframe = dialog.querySelector('iframe');
  assert.equal(dialog.dataset.mode, 'modal');
  assert.equal(document.activeElement.getAttribute('aria-label'), translations[lang].home.albumPlaylist.minimize);
  const url = new URL(iframe.src);
  assert.equal(url.pathname, '/embed/hYvK824FQK8');
  assert.equal(url.searchParams.get('list'), 'PLdg0nPcr3qrw');
  assert.equal(url.searchParams.get('enablejsapi'), '1');
  assert.equal(url.searchParams.has('autoplay'), false);
  assert.equal(new URL(dialog.querySelector('a').href).searchParams.get('list'), 'PLdg0nPcr3qrw');
  assert.equal(document.body.style.overflow, 'hidden');
  await act(async () => click(dialog.querySelector('[aria-label="' + translations[lang].home.albumPlaylist.minimize + '"]')));
  assert.equal(dialog.dataset.mode, 'nonmodal');
  assert.equal(document.body.style.overflow, '');
  assert.equal(document.querySelector('iframe'), iframe, 'iframe remains mounted on minimization');
  assert.equal(document.activeElement.getAttribute('aria-label'), translations[lang].home.albumPlaylist.expand);
  await act(async () => click(document.querySelector('a[href="/news"]')));
  assert.equal(document.querySelector('.home-album-trigger'), null);
  assert.equal(document.querySelector('iframe'), iframe, 'iframe remains mounted after route navigation');
  assert.equal(document.querySelector('dialog').dataset.mode, 'nonmodal');
  await act(async () => click(dialog.querySelector('[aria-label="' + translations[lang].home.albumPlaylist.expand + '"]')));
  assert.equal(dialog.dataset.mode, 'modal');
  assert.equal(document.querySelector('iframe'), iframe, 'iframe remains mounted on expansion');
  await act(async () => dialog.dispatchEvent(new dom.window.Event('cancel', { cancelable: true })));
  await tick();
  assert.equal(document.querySelector('dialog'), null);
  assert.equal(document.body.style.overflow, '');
  await act(async () => click(document.querySelector('a[href="/"]')));
  console.log(`ok ${lang}: minimize, navigation, expansion, same iframe, Escape and cleanup`);
  await act(async () => root.render(null));
}
await act(async () => root.render(app('fr')));
const trigger = document.querySelector('.home-album-trigger');
trigger.focus();
await act(async () => click(trigger));
await act(async () => click(document.querySelector('.home-album-dialog-close')));
await tick();
assert.equal(document.activeElement, trigger);
await act(async () => click(trigger));
await act(async () => click(document.querySelector('dialog')));
assert.equal(document.querySelector('dialog'), null);
await act(async () => root.unmount());
console.log('ok close button, focus restore and backdrop');
