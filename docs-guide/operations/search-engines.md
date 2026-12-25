---
title: Search engines
sidebar_custom_props:
  icon: search
description: "Search with PostgreSQL, Meilisearch or OpenSearch, and how the index is kept up to date."
---

# Search engines

[`GET /search`](/api/search) can use one of three engines. Clients see the same
API either way; only the engine behind it changes.

| Engine | Extra service | Good for |
|---|---|---|
| `postgres` (default) | none | Small and medium installations. Also matches inside words. |
| `meilisearch` | one light container | Medium installations; finds words with typos. |
| `opensearch` | one container, 2 GB of memory or more | Large installations; matches inside words and finds typos. |

Choose the engine with `OLOBASE_SEARCH`. The [setup wizard](../getting-started/installation.md)
asks for it.

## What every engine does the same way

- An entity ID (`E12`) or a property or schema key (`instance_of`) is matched
  exactly, from PostgreSQL, and always comes first.
- Labels and aliases in every language are searched, descriptions are not.
- Results come in the same groups: equal to the text, starting with it,
  containing it. Labels come before aliases, shorter texts first.
- Case follows the language's rules (`istanbul` finds `İstanbul` with
  `lang=tr`), because Olobase normalizes texts itself and does not rely on
  the engine.
- The `kind` and `type` filters, pages, and deleted entities disappearing.

Differences:

| | PostgreSQL | Meilisearch | OpenSearch |
|---|---|---|---|
| Inside a word (`0%` finds `100% juice`) | yes | no: whole words and word beginnings | yes |
| Typos (`constantinopel` finds `Constantinople`) | no | yes, after all other matches | yes, after all other matches |
| New and changed entities | at once | after the search worker indexed them, usually within a second | same as Meilisearch |
| Deepest page | unlimited | the first 1000 results | the first 1000 results |

## Counts and aggregations

The engines differ most in what they can count. `/search` offers only what
all three can do the same way:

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

## How the index stays up to date

Like QLever, the Meilisearch or OpenSearch index is a copy that can always be rebuilt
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

### Rebuilding

To empty the index and fill it again, for example after replacing the
engine's volume or upgrading the engine:

```bash
docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase search-reset
```

The search worker of the running server notices within about ten seconds
and sends every entity again. Until it is done, searches find only the part
already indexed.

If the engine is down, `GET /search` answers `503`. Everything else keeps
working, and the worker catches up when the engine is back.
