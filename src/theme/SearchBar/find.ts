/** Where the search box gets its results from. */
import type {Engine, Hit, Part} from './engine';

/** The search in the browser: loaded with the first search, then kept. */
let engine: Promise<Engine> | undefined;
function loadEngine(index: string): Promise<Engine> {
  engine ??= Promise.all([import('./engine'), fetch(index).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))])
    .then(([m, records]) => new m.Engine(records))
    .catch((e) => {
      // The next search tries again.
      engine = undefined;
      throw e;
    });
  return engine;
}

// Characters that no text has: around the words that were found.
const OPEN = '\uE000';
const CLOSE = '\uE001';

function parts(text: string): Part[] {
  return text
    .split(new RegExp(`(${OPEN}[^${CLOSE}]*${CLOSE})`))
    .filter(Boolean)
    .map((t) => (t.startsWith(OPEN) ? {text: t.slice(1, -1), hit: true} : {text: t, hit: false}));
}

type Found = {url: string; area: string; _formatted: {page: string; path: string[]; text: string}};

async function ask(server: string, q: string, version: string, signal: AbortSignal): Promise<Hit[]> {
  const res = await fetch(server, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      q,
      filter: `version = "${version}"`,
      limit: 20,
      attributesToRetrieve: ['url', 'area', 'page', 'path', 'text'],
      attributesToHighlight: ['page', 'path', 'text'],
      highlightPreTag: OPEN,
      highlightPostTag: CLOSE,
      attributesToCrop: ['text'],
      cropLength: 14,
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(3000)]),
  });
  if (!res.ok) throw new Error(`search: ${res.status}`);
  const {hits} = (await res.json()) as {hits: Found[]};
  return hits.map(({url, area, _formatted: f}) => ({
    url,
    area,
    page: parts(f.page),
    path: f.path.map(parts),
    text: parts(f.text),
  }));
}

/**
 * Asks the search server (Meilisearch), if the site is built with one.
 * Without one, or when it does not answer, the browser searches by itself.
 */
export async function find(
  text: string,
  version: string,
  server: string,
  index: string,
  signal: AbortSignal,
): Promise<Hit[]> {
  if (server) {
    try {
      return await ask(server, text, version, signal);
    } catch (e) {
      if (signal.aborted) throw e;
    }
  }
  return (await loadEngine(index)).search(text, version);
}

/** Before the first letter is typed. */
export function prepare(server: string, index: string): void {
  if (!server) loadEngine(index).catch(() => undefined);
}
