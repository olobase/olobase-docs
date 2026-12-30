/** The search itself; it runs in the browser, on search-index.json. */
import MiniSearch, {type Query} from 'minisearch';
import type {SearchRecord} from '@site/src/plugins/search-index';

/** Words people use for what the documentation calls something else. */
const SYNONYMS: Record<string, string> = {
  source: 'reference', citation: 'reference',
  claim: 'statement', fact: 'statement', triple: 'statement',
  class: 'type', subclass: 'subtype',
  field: 'property', attribute: 'property', predicate: 'property',
  entry: 'item', record: 'item', node: 'item',
  synonym: 'alias', rollback: 'revert', undo: 'revert',
  login: 'sign in', log: 'sign in', sso: 'oidc',
  llm: 'language model', chatgpt: 'language model',
  upload: 'import', install: 'installation', setup: 'installation', env: 'configuration',
};

/** Words of a question that say nothing about its subject. */
const STOP_WORDS = new Set(
  'a an and are can do does for how i in is it my of on or the there to we what when where which why with you'.split(' '),
);

/** A piece of text; `hit` if it matches the query. */
export type Part = {text: string; hit: boolean};
export type Hit = {url: string; area: string; page: Part[]; path: Part[][]; text: Part[]};

/** Names such as base_rev stay whole. */
const words = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}_]+/u).filter(Boolean);

export class Engine {
  private readonly index: MiniSearch;

  constructor(private readonly records: SearchRecord[]) {
    this.index = new MiniSearch({
      fields: ['title', 'above', 'text'],
      // Names are found by their parts too.
      tokenize: (text) => words(text).flatMap((w) => (w.includes('_') ? [w, ...w.split('_').filter(Boolean)] : w)),
      processTerm: (term) => (STOP_WORDS.has(term) ? null : term),
    });
    this.index.addAll(
      records.map((r, id) => {
        const titles = [r.page, ...r.path];
        return {id, title: titles.at(-1), above: titles.slice(0, -1).join(' '), text: r.text};
      }),
    );
  }

  search(text: string, limit = 20): Hit[] {
    let terms = words(text).filter((t) => !STOP_WORDS.has(t));
    if (!terms.length) terms = words(text);
    if (!terms.length) return [];
    const each = terms.map((term, i): Query => {
      // The last word may still be being typed.
      const one = {combineWith: 'OR' as const, queries: [term], prefix: i === terms.length - 1 || term.length > 3};
      const same = SYNONYMS[term];
      return same ? {combineWith: 'OR', queries: [one, {combineWith: 'AND', queries: words(same), prefix: false, fuzzy: false}]} : one;
    });
    const run = (combineWith: 'AND' | 'OR') =>
      this.index.search(
        {combineWith, queries: each},
        {
          boost: {title: 6, above: 2},
          tokenize: (term) => [term],
          processTerm: (term) => term,
          fuzzy: (term) => (term.length > 3 ? 0.2 : false),
          weights: {prefix: 0.6, fuzzy: 0.3},
          // Release notes mention everything and explain little.
          boostDocument: (id) => (this.records[id as number].url.includes('/release-notes') ? 0.3 : 1),
        },
      );
    // Sections with all the words first; if there are few, those with some of them.
    const found = run('AND');
    if (found.length < 5 && terms.length > 1) {
      const seen = new Set(found.map((r) => r.id));
      found.push(...run('OR').filter((r) => !seen.has(r.id)));
    }
    // A name that does not exist as a whole.
    if (!found.length && text.includes('_')) return this.search(text.replaceAll('_', ' '), limit);
    return found.slice(0, limit).map((r) => {
      const record = this.records[r.id as number];
      const mark = (s: string) => parts(s, new Set(r.terms), terms);
      return {
        url: record.url,
        area: record.area,
        page: mark(record.page),
        path: record.path.map(mark),
        text: snippet(mark(record.text)),
      };
    });
  }
}

/** Splits a text at the words that were found. */
function parts(text: string, found: Set<string>, typed: string[]): Part[] {
  const out: Part[] = [];
  const add = (t: string, hit: boolean) => {
    const last = out.at(-1);
    if (last && last.hit === hit) last.text += t;
    else if (t) out.push({text: t, hit});
  };
  const mark = (piece: string) => {
    const word = piece.toLowerCase();
    if (!found.has(word)) {
      if (piece.includes('_') && piece !== '_') piece.split(/(_)/).forEach(mark);
      else add(piece, false);
      return;
    }
    // Of a longer word, only what was typed.
    const start = typed.filter((t) => word.startsWith(t)).sort((x, y) => y.length - x.length)[0];
    const length = start?.length ?? piece.length;
    add(piece.slice(0, length), true);
    add(piece.slice(length), false);
  };
  text.split(/([\p{L}\p{N}_]+)/u).forEach(mark);
  return out;
}

/** The line around the first match, or the beginning. */
function snippet(all: Part[]): Part[] {
  const i = all.findIndex((p) => p.hit);
  const out: Part[] = [];
  if (i > 0) {
    const before = all[i - 1].text;
    const from = before.length > 32 ? before.indexOf(' ', before.length - 32) + 1 : 0;
    out.push({text: (from || i > 1 ? '…' : '') + before.slice(from), hit: false});
  }
  let length = 0;
  for (const p of all.slice(Math.max(i, 0))) {
    out.push({text: p.text.slice(0, 200 - length), hit: p.hit});
    length += p.text.length;
    if (length >= 200) break;
  }
  return out;
}
