// Generate exact navigation rules from the already generated canonical sitemap.
// Precache a separate URL for each offline HTML snapshot. The normal URL
// cannot match the precache route, so online navigation requests reach NetworkOnly.
export const OFFLINE_QUERY = '?__lp_offline=1';
const escapeRegExp = value => value.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
export function navigationPolicy(routes) {
  const known = new Set(routes);
  const host = '(?:conversordeletrasbonitas\\.org|www\\.conversordeletrasbonitas\\.org|(?:[a-z0-9-]+\\.)?letraspro\\.pages\\.dev|127\\.0\\.0\\.1(?::[0-9]+)?|localhost(?::[0-9]+)?)';
  return {
    transform: async entries => ({
      manifest: entries.map(entry => {
        const pathname = '/' + entry.url.replace(/^\//, '');
        return known.has(pathname) ? {...entry, url: pathname + OFFLINE_QUERY} : entry;
      }),
      warnings: [],
    }),
    runtimeCaching: routes.map(route => ({
      urlPattern: new RegExp('^https?://' + host + escapeRegExp(route) + (route === '/' ? '' : '/?') + '(?:\\?[^#]*)?$'),
      // Workbox generateSW permits timeout options only with NetworkFirst.
      // Do not maintain a second stale HTML runtime cache.
      handler: 'NetworkOnly',
      options: { precacheFallback: { fallbackURL: route + OFFLINE_QUERY } },
    })),
  };
}
