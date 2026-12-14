import axios from 'axios';

export const APP_NAME = 'lucas-media-player-mp5';

interface OptionsRequest {
  params?: Record<string, any>;
  method?: 'GET' | 'POST' | 'PUT';
  data?: any;
}

// Cached per warm function instance, so each request doesn't pay an extra round trip to Audius.
const BASE_URL_TTL_MS = 10 * 60 * 1000;
let cachedBaseUrl: { promise: Promise<string>; expiresAt: number } | null = null;

export function getBaseUrl(): Promise<string> {
  if (cachedBaseUrl && cachedBaseUrl.expiresAt > Date.now()) {
    return cachedBaseUrl.promise;
  }

  const promise = axios.get('https://api.audius.co').then(({ data }) => data.data[0] as string);
  cachedBaseUrl = { promise, expiresAt: Date.now() + BASE_URL_TTL_MS };
  promise.catch(() => {
    if (cachedBaseUrl?.promise === promise) cachedBaseUrl = null;
  });
  return promise;
}

export async function makeRequest(endpoint: string, options: OptionsRequest = { method: 'GET' }) {
  const baseUrl = await getBaseUrl();
  const url = new URL(`${baseUrl}/v1${endpoint}`);
  url.searchParams.append('app_name', APP_NAME);

  if (options.params) {
    for (const [key, value] of Object.entries(options.params)) {
      if (Array.isArray(value)) {
        value.forEach((v) => url.searchParams.append(key, v));
      } else {
        url.searchParams.append(key, value);
      }
    }
  }

  const response = await axios({
    url: url.toString(),
    method: options.method || 'GET',
    data: options.data || null,
  });
  return response.data.data;
}
