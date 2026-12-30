// Fills Meilisearch from build/search-index.json: npm run search:index
//
// MEILI_URL  address of Meilisearch (default http://localhost:7710)
import {readFile} from 'node:fs/promises';

const read = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), 'utf8'));
const host = (process.env.MEILI_URL || 'http://localhost:7710').replace(/\/+$/, '');
const INDEX = 'docs';
const NEXT = 'docs_next';

async function call(method, path, body) {
  const res = await fetch(host + path, {
    method,
    headers: {'Content-Type': 'application/json'},
    body: body && JSON.stringify(body),
  });
  const answer = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${answer.message ?? ''}`);
  return answer;
}

/** Makes a change and waits until it is done; `allowed` is an error that does not matter. */
async function change(method, path, body, allowed) {
  const {taskUid} = await call(method, path, body);
  for (let i = 0; i < 600; i++) {
    const task = await call('GET', `/tasks/${taskUid}`);
    if (task.status === 'succeeded' || (task.error && task.error.code === allowed)) return;
    if (task.error) throw new Error(`${method} ${path}: ${task.error.message}`);
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${method} ${path}: not done after a minute`);
}

const plural = (word) => (word.endsWith('y') ? `${word.slice(0, -1)}ies` : `${word}s`);

const {synonyms, stopWords} = await read('src/search-words.json');
const sections = await read('build/search-index.json');

// Filled beside the old index and then exchanged: the search never pauses.
await change('DELETE', `/indexes/${NEXT}`, undefined, 'index_not_found');
await change('POST', '/indexes', {uid: NEXT, primaryKey: 'id'});
await change('PATCH', `/indexes/${NEXT}/settings`, {
  searchableAttributes: ['title', 'above', 'text'],
  filterableAttributes: ['version'],
  displayedAttributes: ['url', 'area', 'page', 'path', 'text'],
  rankingRules: ['words', 'typo', 'weight:desc', 'attributeRank', 'proximity', 'guide:desc', 'wordPosition', 'exactness', 'depth:asc'],
  synonyms: Object.fromEntries(Object.entries(synonyms).map(([word, same]) => [word, [same, plural(same)]])),
  stopWords: stopWords.split(' '),
  pagination: {maxTotalHits: 100},
});
await change('POST', `/indexes/${NEXT}/documents`, sections.map((s, id) => {
  const titles = [s.page, ...s.path];
  return {
    ...s,
    id,
    title: titles.at(-1),
    above: titles.slice(0, -1).join(' '),
    // Release notes mention everything and explain little.
    weight: s.url.includes('/release-notes') ? 0 : 1,
    // Of equally good results: the guide before the API, a page before its sections.
    guide: s.area.startsWith('Guide') ? 1 : 0,
    depth: s.path.length,
  };
}));
await change('POST', '/indexes', {uid: INDEX, primaryKey: 'id'}, 'index_already_exists');
await change('POST', '/swap-indexes', [{indexes: [INDEX, NEXT]}]);
await change('DELETE', `/indexes/${NEXT}`);
console.log(`${sections.length} sections indexed.`);
