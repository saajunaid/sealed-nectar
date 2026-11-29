/// <reference lib="webworker" />
/**
 * Service worker (spec §3.3, §3.4, §5 PWA):
 * - precache the app shell, fonts, map style assets and 480px photo thumbnails (injected manifest);
 * - CacheFirst with expiry for larger photo sizes (cached on first view);
 * - PMTiles: CacheFirst + RangeRequestsPlugin, so once "Download map" has stored the whole file,
 *   range requests are answered from the cache and the map works offline;
 * - offline fallback page for navigations.
 */
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from 'workbox-precaching'
import { registerRoute, setCatchHandler } from 'workbox-routing'
import { CacheFirst, NetworkFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { RangeRequestsPlugin } from 'workbox-range-requests'

declare const self: ServiceWorkerGlobalScope

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

registerRoute(
  ({ url }) => url.pathname.endsWith('.pmtiles'),
  new CacheFirst({
    cacheName: 'map-pmtiles', // must match PMTILES_CACHE in MapPage.tsx
    matchOptions: { ignoreSearch: true, ignoreVary: true },
    plugins: [new CacheableResponsePlugin({ statuses: [200] }), new RangeRequestsPlugin()],
  }),
)

registerRoute(
  ({ url }) => url.pathname.includes('/photos/'),
  new CacheFirst({
    cacheName: 'photos',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] }), new ExpirationPlugin({ maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 120 })],
  }),
)

registerRoute(({ request }) => request.mode === 'navigate', new NetworkFirst({ cacheName: 'pages', networkTimeoutSeconds: 4 }))

setCatchHandler(async ({ request }) => {
  if (request.destination === 'document') return (await matchPrecache('index.html')) ?? (await matchPrecache('offline.html')) ?? Response.error()
  return Response.error()
})

self.addEventListener('message', (e) => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting()
})
