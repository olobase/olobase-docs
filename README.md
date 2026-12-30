# olobase-docs

Documentation for [Olobase](https://github.com/olobase/olobase), a self-hosted
knowledge graph server. Built with [Docusaurus](https://docusaurus.io/).

| Directory | URL | Content |
|---|---|---|
| `docs-guide/` | `/guide/` | Introduction, getting started, concepts, SPARQL, operations |
| `docs-api/` | `/api/` | REST API reference |
| `src/pages/` | `/` | Home page |

## Development

Requires Node.js 20 or newer.

```bash
npm install
npm start          # http://localhost:3000, reloads on change
```

## Build

```bash
npm run build      # static site in build/
npm run serve      # preview the build
```

`SITE_URL` and `BASE_URL` set where the site is served (default:
`https://olobase.org` at `/`).

## Publishing

Each push to `main` publishes the site at `docs.olobase.org` with GitHub Pages
(`.github/workflows/publish.yml`). Set up once in the settings of the repository,
under Pages: source “GitHub Actions”, custom domain `docs.olobase.org`.

`NO_INDEX: 'true'` in the workflow asks Google and others to leave the site out.
Remove it when the documentation is announced.

The published site counts visitors with [GoatCounter](https://www.goatcounter.com/),
without cookies (`GOATCOUNTER` in the workflow). Other builds count nothing.

## Search

The search box runs in the browser. Each build writes `search-index.json` from
its pages (`src/plugins/search-index.ts`), with one record for each section;
[MiniSearch](https://github.com/lucaong/minisearch) searches it. No server is
needed.

- With `npm start` there is no index: try the search with `npm run build` and
  `npm run serve`.
- Words with the same meaning are in `SYNONYMS` in `src/theme/SearchBar/engine.ts`.

## Writing

- English, short sentences, present tense.
- Examples use a fresh installation on `localhost:8080` and the token
  `alice-token-0123456789`. Keep IDs consistent across pages
  (`P1` instance of, `E1` human, `E2` Ada Lovelace).
- Show real requests and responses; run them against a local server before
  publishing.
