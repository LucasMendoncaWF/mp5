// Hard block for Meta's AI crawler (meta-externalagent). robots.txt already disallows it,
// but Meta says robots.txt changes can take up to 24h to be picked up.
// The `header` match makes Netlify run this function only for that user agent, so regular
// visitors never reach it. The check below is a second guard: anything else passes through.
const META_CRAWLER = /meta-externalagent/i;

export default (request: Request) => {
  // Let it read robots.txt (Disallow: /) so it learns to stop crawling, instead of only
  // getting errors and retrying its URL list.
  if (new URL(request.url).pathname === '/robots.txt') return;

  if (META_CRAWLER.test(request.headers.get('user-agent') ?? '')) {
    return new Response('Forbidden', { status: 403 });
  }
};

export const config = {
  path: '/*',
  header: { 'user-agent': 'meta-externalagent|Meta-ExternalAgent' },
};
