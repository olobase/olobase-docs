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

## Writing

- English, short sentences, present tense.
- Examples use a fresh installation on `localhost:8080` and the token
  `alice-token-0123456789`. Keep IDs consistent across pages
  (`P1` instance of, `E1` human, `E2` Ada Lovelace).
- Show real requests and responses; run them against a local server before
  publishing.
