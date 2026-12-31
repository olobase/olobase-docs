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

The site at `docs.olobase.org` is built with these values in the environment, and
served as plain files:

| Name | Value |
|---|---|
| `SITE_URL` | `https://docs.olobase.org` |
| `SEARCH_URL` | `/search`: where the search is answered (see below) |
| `NO_INDEX` | `true` asks Google and others to leave the site out |
| `GOATCOUNTER` | address of [GoatCounter](https://www.goatcounter.com/), which counts visitors without cookies |

Without them, `npm run build` makes a site that counts nothing and needs no
server for its search.

## Versions

Readers see the newest release first and can choose another version at the top.

| Folder | Version | Address |
|---|---|---|
| `docs-guide`, `docs-api` | the next release, in development | `/guide/next`, `/api/next` |
| `*_versioned_docs/version-0.4` | v0.4 | `/guide`, `/api` |
| `*_versioned_docs/version-0.3` | v0.3 | `/guide/0.3`, `/api/0.3` |

Write about new features in `docs-guide` and `docs-api`. A correction that also
applies to a released version goes into its folder too. Pictures are in the
`img` folder beside the pages, so each version keeps its own. Links between the
guide and the API are written without a version (`/api/search`) and lead to the same
version.

When a minor version is released, for example 0.5:

```bash
npm run docusaurus docs:version:guide 0.5
npm run docusaurus docs:version:api 0.5
```

Then change the labels in `versions` in `docusaurus.config.ts`, and the version in
`announcementBar`.

## Search

Each build writes `search-index.json` from its pages
(`src/plugins/search-index.ts`), with one record for each section. On the public
site, [Meilisearch](https://www.meilisearch.com/) searches it. (Olobase itself
does not use Meilisearch.)

```bash
npm run build
docker compose -f search/docker-compose.yml up -d --wait
npm run search:index
```

- Meilisearch has no key and listens on `127.0.0.1:7710` only. The web server
  passes `POST /search` on to `http://127.0.0.1:7710/indexes/docs/search`, and
  nothing else.
- `npm run search:index` fills a new index and then exchanges it with the old one:
  run it after each build, and after Meilisearch was updated.
- Without `SEARCH_URL`, or when Meilisearch does not answer, the browser searches
  `search-index.json` by itself, with [MiniSearch](https://github.com/lucaong/minisearch).
- With `npm start` there is no index: try the search with `npm run build` and
  `npm run serve`.
- Words with the same meaning are in `src/search-words.json`, for both.

## Writing

- English, short sentences, present tense.
- Examples use a fresh installation on `localhost:8080` and the token
  `alice-token-0123456789`. Keep IDs consistent across pages
  (`P1` instance of, `E1` human, `E2` Ada Lovelace).
- Show real requests and responses; run them against a local server before
  publishing.
