import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // The real pages are static and get prerendered at build time. The wildcard
  // 404 route has no enumerable path, so it has to be rendered on demand —
  // leaving it on Prerender makes the engine bail and Express emit its own
  // "Cannot GET" page instead of the branded one.
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'home', renderMode: RenderMode.Server },
  { path: 'portfolio', renderMode: RenderMode.Prerender },
  { path: 'resume', renderMode: RenderMode.Prerender },
  { path: 'contact', renderMode: RenderMode.Prerender },
  { path: 'privacy', renderMode: RenderMode.Prerender },
  { path: '404', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Server },
];
