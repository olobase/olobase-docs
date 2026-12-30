/**
 * Writes search-index.json for the search box, from the pages of each build:
 * one record for each section, so that a result leads to the right heading.
 */
import {readFile, readdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import type {Plugin} from '@docusaurus/types';
import {load, type CheerioAPI} from 'cheerio';

type Nodes = ReturnType<ReturnType<CheerioAPI['root']>['contents']>;

export type SearchRecord = {
  /** Version of the documentation: "0.3", or "current" for the next one. */
  version: string;
  url: string;
  /** Where the page is, e.g. "Guide › Concepts". */
  area: string;
  page: string;
  /** Headings from the page down to this section; empty for its beginning. */
  path: string[];
  text: string;
};

const clean = (text: string) => text.replace(/[\u200B\u00AD]/g, '').replace(/\s+/g, ' ').trim();

export function records(html: string, file: string): SearchRecord[] {
  const $ = load(html);
  const body = $('article .theme-doc-markdown');
  const version = $('meta[name=docusaurus_version]').attr('content');
  if (!body.length || !version) return [];
  const canonical = $('link[rel=canonical]').attr('href');
  if (!canonical) throw new Error(`${file}: no canonical address`);
  const {pathname} = new URL(canonical);
  const crumbs = $('.breadcrumbs__item').toArray().map((e) => clean($(e).text())).filter(Boolean);
  const area = [file.startsWith('api/') ? 'REST API' : 'Guide', ...crumbs.slice(0, -1)].join(' › ');
  const page = clean(body.find('h1').first().text());
  body.find('.hash-link, button, svg, style, script').remove();
  // Cells and lines would run into each other.
  body.find('td, th, li, p, br, div').after(' ');

  const out: SearchRecord[] = [{version, url: pathname, area, page, path: [], text: ''}];
  const levels: string[] = [];
  const add = (text: string) => {
    out[out.length - 1].text += text;
  };
  const walk = (nodes: Nodes) => {
    for (const node of nodes.toArray()) {
      const level = /^h([2-4])$/.exec('name' in node ? node.name : '')?.[1];
      if (level) {
        levels.length = Math.min(levels.length, Number(level) - 2);
        levels.push(clean($(node).text()));
        out.push({version, url: `${pathname}#${$(node).attr('id')}`, area, page, path: [...levels], text: ''});
      } else if (node.type === 'text') {
        add($(node).text());
      } else if ('name' in node && node.name !== 'h1') {
        if ($(node).find('h2, h3, h4').length) walk($(node).contents());
        else add(`${$(node).text()} `);
      }
    }
  };
  walk(body.contents());
  return out.map((r) => ({...r, text: clean(r.text)}));
}

export default function searchIndex(): Plugin {
  return {
    name: 'search-index',
    async postBuild({outDir}) {
      const files = (await readdir(outDir, {recursive: true})).filter((f) => f.endsWith('index.html')).sort();
      const all: SearchRecord[] = [];
      for (const f of files) all.push(...records(await readFile(join(outDir, f), 'utf8'), f.replaceAll('\\', '/')));
      if (all.length < 50) throw new Error(`search index: only ${all.length} sections found; has the theme changed?`);
      await writeFile(join(outDir, 'search-index.json'), JSON.stringify(all));
    },
  };
}
