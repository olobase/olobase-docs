---
title: Search engines
sidebar_custom_props:
  icon: search
description: "Search with PostgreSQL, QLever or OpenSearch, and how the index is kept up to date."
---

# Search engines

[`GET /search`](/api/search) can use one of three engines. Clients see the same
API either way; only the engine behind it changes.

| | PostgreSQL | QLever | OpenSearch |
|---|---|---|---|
| `OLOBASE_SEARCH` | `postgres` (default) | `qlever` (experimental) | `opensearch` |
| Entities in your project (a guide, not a limit) | up to 500,000 | millions | millions |
| Extra container | none | one | one |
| Extra memory | none | 0.3 to 2 GB | about 2 GB |
| New and changed entities can be found | at once | after about a second | after 1 to 5 seconds |
| Words in any order (`lovelace ada` finds `Ada Lovelace`) | no | yes | yes |
| Inside a word (`tanbul` finds `İstanbul`) | yes | no: whole words and word beginnings | yes |
| Accents left out (`zurich` finds `Zürich`) | yes | yes | partly: only as a typo, so not `cigir` for `Çığır` |
| Finds words with typos (`constantinopel` finds `Constantinople`) | no | no | yes, in labels and aliases, after all other matches |
| [Completes words](/api/search#complete-words) while typing (`gü`: `güneş`, `güvenç`) | no | yes | no |
| ["Did you mean"](/api/search#did-you-mean) when nothing is found | yes | yes | yes |
| Deepest page | unlimited | the first 1000 results | the first 1000 results |

**Which one?** Start with PostgreSQL: it needs nothing extra, and you can
change the engine at any time, because every index is built from PostgreSQL.
With 500,000 entities, rare words were found in a few milliseconds, but a word
with 260,000 matches took over a second. If common words get slow, or if you
want words completed while typing, use QLever. Choose OpenSearch for typo
tolerance, or if you want to run search on a cluster.

The [setup wizard](../getting-started/installation.md) shows this comparison
and asks for the engine. Later, change `OLOBASE_SEARCH`.

## Speed with 4 million entities

Measured with 4.24 million real entities (items from Wikidata with their
German, English and Turkish names) on a laptop, through `GET /search`:

| | PostgreSQL | QLever | OpenSearch |
|---|---|---|---|
| A name (`Berlin`, `Beethoven`) | 0.1 to 0.3 s | 0.4 to 0.6 s | about 2 s |
| A rare word | under 0.1 s | 0.2 to 0.4 s | about 2 s |
| A word with 18,000 matches (`john`) | 3 s | 0.6 s | about 2 s |
| A word with 455,000 matches (`kategori`) | over 15 s | 3.5 s | 2.5 s |
| One letter (`a`) | over 15 s | 3.6 s | 4 s |
| With counts by kind and type | 0.5 to 7 s | 1.1 to 1.3 s | 1.1 s |
| Memory of the engine | the database's | 0.3 GB | 1.9 GB |
| Size of the index | in the database | 1.7 GB | 1.0 to 1.4 GB |

- QLever's cache was emptied before every search. The same search again takes
  20 to 90 ms.
- PostgreSQL ran with its default settings. It is the fastest for rare words
  and the slowest for common ones, because it reads and sorts every match.
- OpenSearch takes about as long for every search because Olobase also asks it
  for matches inside words, for which it reads its whole list of texts. The
  container had 1 GB of heap; more memory or a cluster was not tried.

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

## Counts and aggregations

The engines differ most in what they can count. `/search` offers only what
all of them can do the same way:

| | PostgreSQL | QLever | OpenSearch |
|---|---|---|---|
| Count by a field (terms) | yes | yes | yes |
| Smallest and largest number, average, sum | yes | yes | yes |
| Percentiles | yes | no | yes |
| Histogram, date histogram | yes (with more work) | yes (with more work) | yes |
| Nested aggregations | yes (with more work) | yes (with more work) | yes |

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

## PostgreSQL

Nothing to set up: it is the default and searches the database itself.

### Time limit

In a large project, a very short or very common text can match hundreds of
thousands of entries. PostgreSQL stops a search after 10 seconds, so that it
does not slow down the others, and `GET /search` answers `503` with the code
`search_timeout`. Change the limit with `OLOBASE_SEARCH_TIMEOUT` (seconds). If
people run into it often, use QLever.

## QLever

:::note[Experimental]

Search with QLever passes the same tests as the other engines and was measured
with 4 million real entities, but it is new. PostgreSQL stays the default.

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

Like the SPARQL data in QLever, a search engine's index is a copy that can always be rebuilt
from PostgreSQL. Every write is recorded in PostgreSQL first. A search
worker, which runs in every server process, reads those changes in order
and sends the new version of each changed entity to the engine. Several
server processes may run it; only one of them works at a time.

`/health` shows how far behind it is:

```json
{ "search": { "engine": "opensearch", "lag": 0 } }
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
| `olobase search dump` | QLever only: writes the whole search index as Turtle to standard output, to [build it from a file](#build-the-qlever-index-from-a-file) |
| `olobase search sync-reset 123456` | Sets the search worker's position, after building an index from a dump |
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

### Build the QLever index from a file

With millions of entities, `reindex` gets slow in QLever, because each batch is
added to an index that already holds many changes. Building the index from a
file is much faster: 4.24 million entities took 8 minutes (a 5.6 GB file).
OpenSearch does not need this; its `reindex` took 14 minutes for the same data.

```bash
# 1. Write the search data, from one consistent snapshot.
docker compose -f deploy/docker-compose.yml run --rm --no-deps -T olobase search dump > search.ttl
#    stderr: dump corresponds to change_log seq 123456; …

# 2. Replace the index. Until step 3 is done, searches answer 503.
docker compose -f deploy/docker-compose.yml stop qlever-search
docker compose -f deploy/docker-compose.yml run --rm --no-deps \
  -v "$PWD/search.ttl:/search.ttl:ro" qlever-search \
  'cd /data && rm -f olobase.* && /qlever/qlever-index -i olobase -f /search.ttl -F ttl'
docker compose -f deploy/docker-compose.yml up -d --wait qlever-search

# 3. Let the worker continue from the position of the dump.
docker compose -f deploy/docker-compose.yml run --rm --no-deps olobase search sync-reset 123456
```

Changes made in the meantime are applied by the worker afterwards.
