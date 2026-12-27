---
title: Search engines
sidebar_custom_props:
  icon: search
description: "Search with PostgreSQL, Meilisearch, OpenSearch or QLever, and how the index is kept up to date."
---

# Search engines

[`GET /search`](/api/search) can use one of four engines. Clients see the same
API either way; only the engine behind it changes.

| Engine | Extra service | Good for |
|---|---|---|
| `postgres` (default) | none | Small and medium installations. Also matches inside words. |
| `meilisearch` | one light container | Medium installations; finds words with typos. |
| `opensearch` | one container, 2 GB of memory or more | Large installations; matches inside words and finds typos. |
| `qlever` (experimental) | a second QLever | Trying out search with the engine that also runs SPARQL. |

Choose the engine with `OLOBASE_SEARCH`. The [setup wizard](../getting-started/installation.md)
asks for it.

## What every engine does the same way

- An entity ID (`E12`) or a property or schema key (`instance_of`) is matched
  exactly, from PostgreSQL, and always comes first.
- Labels and aliases in every language are searched, descriptions are not.
  Statement values (strings, external IDs, texts) are searched too and come
  after all label and alias matches.
- Results come in the same groups: equal to the text, starting with it,
  containing it. Labels come before aliases, shorter texts first.
- Case follows the language's rules (`istanbul` finds `İstanbul` with
  `lang=tr`), because Olobase normalizes texts itself and does not rely on
  the engine.
- The `kind` and `type` filters, pages, and deleted entities disappearing.

Differences:

| | PostgreSQL | Meilisearch | OpenSearch | QLever |
|---|---|---|---|---|
| Inside a word (`0%` finds `100% juice`) | yes | no: whole words and word beginnings | yes | no: whole words and word beginnings |
| Typos in labels and aliases (`constantinopel` finds `Constantinople`) | no | yes, after all other matches | yes, after all other matches | no |
| Accents left out (`guvenc` finds `Güvenç`) | yes, after texts that match as spelled | depends on the engine | depends on the engine | yes, as in PostgreSQL |
| [Completes words](/api/search#complete-words) while typing (`gü`: `güneş`, `güvenç`) | no | no | no | yes |
| New and changed entities | at once | after the search worker indexed them, usually within a second | same as Meilisearch | same as Meilisearch |
| Deepest page | unlimited | the first 1000 results | the first 1000 results | the first 1000 results |

## Counts and aggregations

The engines differ most in what they can count. `/search` offers only what
all of them can do the same way (QLever as well):

| | OpenSearch | Meilisearch | PostgreSQL |
|---|---|---|---|
| Count by a field (terms) | yes | yes | yes |
| Smallest and largest number | yes | yes | yes |
| Average, sum, percentiles | yes | no | yes |
| Histogram, date histogram | yes | no | yes (with more work) |
| Nested aggregations | yes | no | yes (with more work) |

So `/search` returns a [total and facet counts](/api/search#facets): by kind
and by type. Olobase does not pass an engine's own aggregation language
through, because the API would then depend on the engine, and installations
with another engine would lose the feature.

Statistics over the data, such as the average population of cities, births
per century or universities per country, are questions for the knowledge
graph. Ask them with [SPARQL](../sparql/querying.md) (`GROUP BY`, `COUNT`,
`AVG`, `SUM`, `MIN`, `MAX`): it counts statements, qualifiers and ranks
correctly, while a search index holds only a flattened copy.

```sparql
SELECT ?country (COUNT(?university) AS ?n) WHERE {
  ?university obd:P1 obe:E40 ;   # instance of: university
              obd:P17 ?country .  # country
}
GROUP BY ?country
ORDER BY DESC(?n)
```

## Meilisearch

### With Docker Compose

Set these in `deploy/.env` (the wizard does it when you choose
`meilisearch`) and start again:

```bash
OLOBASE_SEARCH=meilisearch
OLOBASE_SEARCH_URL=http://meilisearch:7700
MEILI_MASTER_KEY=<at least 16 random characters>
OLOBASE_SEARCH_KEY=<the same key>
COMPOSE_PROFILES=panel,meilisearch
```

```bash
docker compose -f deploy/docker-compose.yml up -d
```

The `meilisearch` service keeps its data in the `meili` volume and listens
on `127.0.0.1:7700` only. Clients always search through Olobase.

### On your own

| Variable | |
|---|---|
| `OLOBASE_SEARCH` | `meilisearch` |
| `OLOBASE_SEARCH_URL` | The Meilisearch address, e.g. `http://meilisearch:7700`. |
| `OLOBASE_SEARCH_KEY` | The master key, or an API key that may search, add and delete documents and change index settings. |
| `OLOBASE_SEARCH_INDEX` | Index name, default `olobase`: lower-case letters, digits, `-` and `_`. Several installations can share one Meilisearch with different names. |

Olobase creates the index and its settings itself.

## OpenSearch

### With Docker Compose

Set these in `deploy/.env` (the wizard does it when you choose
`opensearch`) and start again:

```bash
OLOBASE_SEARCH=opensearch
OLOBASE_SEARCH_URL=http://opensearch:9200
COMPOSE_PROFILES=panel,opensearch
```

The `opensearch` service is a single node with 1 GB of heap
(`OPENSEARCH_HEAP=2g` for more), its data in the `opensearch` volume. It
runs without the security plugin, so it must stay on the internal network:
its port is published on `127.0.0.1:9200` only, for debugging.

### An existing cluster

Point Olobase at it; use https and a user that may create, write and read
the index:

| Variable | |
|---|---|
| `OLOBASE_SEARCH` | `opensearch` |
| `OLOBASE_SEARCH_URL` | e.g. `https://search.example.org:9200`. The certificate must be valid. |
| `OLOBASE_SEARCH_KEY` | `user:password` (basic authentication). |
| `OLOBASE_SEARCH_INDEX` | Index name, default `olobase`: lower-case letters, digits, `-` and `_`. |

Olobase creates the index and its mapping itself.

## QLever

:::note[Experimental]

Search with QLever passes the same tests as the other engines, but it has only
been measured with generated data so far. PostgreSQL stays the default.

:::

Search runs in a QLever of its own, next to the one for SPARQL. In a shared
one, `/sparql` would show the search data to everyone. Every word of the
query must occur, in any order; the last one may be the beginning of a word.

### With Docker Compose

Set these in `deploy/.env` (the wizard does it when you choose `qlever`) and
start again:

```bash
OLOBASE_SEARCH=qlever
OLOBASE_SEARCH_URL=http://qlever-search:7019
OLOBASE_SEARCH_KEY=<a random secret, e.g. from openssl rand -hex 24>
COMPOSE_PROFILES=panel,qlever-search
```

```bash
docker compose -f deploy/docker-compose.yml up -d
```

The `qlever-search` service keeps its data in the volume of the same name and
listens on `127.0.0.1:7020` only (`QLEVER_SEARCH_HOST_PORT`). It may use 2 GB
of memory for queries (`QLEVER_SEARCH_MEMORY`). The server fills the index by
itself when it starts. To go back, set `OLOBASE_SEARCH=postgres`.

### On your own

| Variable | |
|---|---|
| `OLOBASE_SEARCH` | `qlever` |
| `OLOBASE_SEARCH_URL` | The address of the QLever for search. Start it with `--persist-updates`. |
| `OLOBASE_SEARCH_KEY` | Its access token. Only the search worker sends it. |
| `OLOBASE_SEARCH_INDEX` | Index name, default `olobase`: lower-case letters, digits, `-` and `_`. |

## How the index stays up to date

Like the SPARQL data in QLever, a search engine's index is a copy that can always be rebuilt
from PostgreSQL. Every write is recorded in PostgreSQL first. A search
worker, which runs in every server process, reads those changes in order
and sends the new version of each changed entity to the engine. Several
server processes may run it; only one of them works at a time.

`/health` shows how far behind it is:

```json
{ "search": { "engine": "meilisearch", "lag": 0 } }
```

`lag` is the number of changes not yet in the index (`null` before the
worker first ran).

### Index commands

The same commands work for every external engine; with PostgreSQL search
there is no index to manage. Run them from the `olobase` binary with the
same settings as the server, for example:

```bash
docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase search status
```

| Command | What it does |
|---|---|
| `olobase search status` | Engine and index, documents in the index, entities in PostgreSQL, changes not indexed yet |
| `olobase search create` | Creates the index and applies its settings. Safe to run again; the server also does this when it starts |
| `olobase search reindex` | Empties the index and sends every entity again from PostgreSQL, then waits until the index is complete. Use it after replacing the engine's volume or upgrading the engine. Servers can keep running; until it is done, searches find only the part already indexed |
| `olobase search reindex E12 E13` | Sends only these entities to the index again; deleted ones are removed from it. The rest of the index and the worker's position stay as they are. Useful for tests, or to check one entity after changing the engine's settings |
| `olobase search drop` | Deletes the index and the worker's position. Searches answer `503` until the index is created again |

After an upgrade that changes what is indexed, the server refills the index
by itself when it starts (OpenSearch recreates it first); searches find only
the part already indexed until it is done.

A complete index has as many documents as there are entities:

```text
engine:    opensearch index olobase at http://opensearch:9200
documents: 30
entities:  30 (not deleted, in PostgreSQL)
lag:       0
```

If the engine is down, `GET /search` answers `503`. Everything else keeps
working, and the worker catches up when the engine is back.
