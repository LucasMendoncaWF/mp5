// Per-IP rate limit for everything that reaches Next.js or the Netlify Functions.
// Netlify enforces `rateLimit` before this code runs and answers 429 above the limit.
// Returning nothing lets the request continue down the chain untouched.
export default () => {};

export const config = {
  path: '/*',
  // Static assets are served by the CDN and a single page load fetches many of them.
  excludedPath: [
    '/_next/static/*',
    '/_next/image',
    '/images/*',
    '/fonts/*',
    '/favicon.ico',
    '/robots.txt',
  ],
  rateLimit: {
    windowLimit: 120,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
