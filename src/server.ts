import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/**', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Serve the static Reversl game at /reversl (static middleware has index:false,
 * so directory requests need an explicit route to the copied index.html).
 */
app.get('/reversl', (req, res) => {
  res.sendFile(resolve(browserDistFolder, 'reversl', 'index.html'));
});

/** Paths the Angular router recognises; anything else renders the 404 page. */
const knownRoutes = new Set([
  '/',
  '/home',
  '/portfolio',
  '/resume',
  '/contact',
  '/privacy',
]);

/**
 * Handle all other requests by rendering the Angular application. Unknown paths
 * still render (the wildcard route shows the branded 404 page), but they are
 * sent with a 404 status so crawlers and clients aren't told the page exists.
 */
app.use('/**', (req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => {
      if (!response) {
        next();
        return;
      }
      // writeResponseToNodeResponse takes the status from the Response object,
      // so the status has to be swapped before handing it over.
      // req.path is relative to the middleware mount point, so read the full
      // request URL instead and drop any query string.
      const pathname = req.originalUrl.split('?')[0].replace(/\/+$/, '') || '/';
      const isKnown = knownRoutes.has(pathname);
      const finalResponse = isKnown
        ? response
        : new Response(response.body, { status: 404, headers: response.headers });
      return writeResponseToNodeResponse(finalResponse, res);
    })
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * The request handler used by the Angular CLI (dev-server and during build).
 */
export const reqHandler = createNodeRequestHandler(app);
