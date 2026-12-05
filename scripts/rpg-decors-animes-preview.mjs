/** Galerie de contrôle : node scripts/rpg-decors-animes-preview.mjs */
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';

export async function creerApercuDecors(port = 0) {
  const server = await createServer({
    configFile: false, base: '/', logLevel: 'error',
    server: { host: '0.0.0.0', port, allowedHosts: true },
    plugins: [react(), {
      name: 'apercu-decors',
      configureServer(vite) {
        vite.middlewares.use(async (req, res, next) => {
          if (req.url.split('?')[0] !== '/') return next();
          const html = await vite.transformIndexHtml(req.url, '<!doctype html><html lang="fr"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Décors animés — aperçu</title></head><body style="margin:0"><div id="root"></div><script type="module" src="/scripts/rpg-decors-animes-fixture.jsx"></script></body></html>');
          res.setHeader('Content-Type', 'text/html'); res.end(html);
        });
      },
    }],
  });
  await server.listen();
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = await creerApercuDecors(Number(process.env.PORT || 5173));
  console.log(`Aperçu des décors sur le port ${server.httpServer.address().port}`);
}
