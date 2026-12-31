---
title: Bulk import
sidebar_custom_props:
  icon: upload
description: "olobase import: load millions of entities from a file, straight into PostgreSQL."
---

# Bulk import

`olobase import` loads a file of entities straight into PostgreSQL, without
the API. It is made for the first load of a large installation, and for
restoring an [export](/api/entities/export).

| | [`POST /entities/batch`](/api/entities/batch) | `olobase import` |
|---|---|---|
| Size | up to 10,000 entities per request | no limit |
| Can | create and update | create only |
| Runs | from anywhere, with a token | on the server, with access to the database |
| Transaction | one per request | one for the whole file |

The rules are the same: every entity is validated, gets a revision, and shows
up in the history, in search and in SPARQL.

## The file

One entity document per line
([NDJSON](https://github.com/ndjson/ndjson-spec)), the same documents as for
the batch endpoint:

```json title="entities.ndjson"
{"id":"_:ada","kind":"item","labels":{"en":"Ada Lovelace"},"statements":{"instance_of":[{"value":{"type":"item","value":"_:person"}}]}}
{"id":"_:person","kind":"item","labels":{"en":"person"}}
{"kind":"property","datatype":"item","key":"instance_of","labels":{"en":"instance of"}}
```

| `id` | |
|---|---|
| left out | The entity gets a new ID. |
| `"_:name"` | The entity gets a new ID. `_:name` stands for it anywhere in the file, also in earlier lines. |
| `"E42"` | The entity keeps this ID. It must not be in use, not even by a deleted entity. New entities are numbered after the highest one. |

- Lines can be in any order.
- Entities that are in the database already can be linked to by ID.
- A property key that no property has creates the property, as in the API. It
  is better to define the properties in the file, with labels and
  descriptions.
- `rev` is ignored: every imported entity starts at revision 1.
- There are no schema warnings. After the import, open a schema and
  [check all items](../concepts/schemas.md#checking-all-items).

## Running it

Check the file first. Nothing is written:

```bash
olobase import --dry-run entities.ndjson
```

Then import it:

```bash
olobase import --comment "first load" entities.ndjson
```

With Docker Compose, send the file through standard input (`-`):

```bash
docker compose -f deploy/docker-compose.yml run --rm -T --no-deps olobase \
  import - < entities.ndjson
```

Standard input also takes compressed files:
`zstdcat entities.ndjson.zst | olobase import -`. It is copied to the
temporary directory first, because the file is read more than once.

| Option | |
|---|---|
| `--dry-run` | Only check the file. |
| `--comment <text>` | Edit summary for every entity that has no `comment` of its own. |
| `--online` | Never lock out a running server; see [below](#while-a-server-is-running). |

The database comes from `DATABASE_URL`, as for the server, and
`OLOBASE_LANGUAGES`, `OLOBASE_CREATE_PROPERTIES` and the other settings apply.

## Problems in the file

The whole file is checked before anything is written. Problems are listed
with their line; the codes are those of the
[API](/api/errors):

```text
line 12: statements.born[0].value: E99 does not exist (entity_not_found)
line 40: labels: line 7 has the same label and description (label_description_not_unique)
2 problems; nothing was imported
```

The first 100 are shown. The import is one transaction: if it is
interrupted, nothing of it remains. It may have used up some ID numbers.

[Schema](/guide/concepts/schemas) warnings are not shown, as they never block
a write. The control panel shows them for each item.

## While a server is running

If the file has more entities than the database, the indexes are removed and
built again at the end, which is several times faster. The tables are locked
meanwhile: **requests to a running server wait until the import is done.**

With `--online`, or if the database already has more entities than the file,
the indexes stay, and the server works as usual.

## Afterwards

SPARQL and the search index are filled by the running server, in the
background. `sync_lag` in [`GET /health`](/api/health) shows how many entities
SPARQL is still missing; about 700 entities a second were added in a test on
a laptop. After a very large import it is faster to
[rebuild QLever from a dump](./sync-and-rebuild.md#full-rebuild-from-a-dump).
If QLever is also the search engine, build
[its search index from a file](./search-engines.md#build-the-qlever-index-from-a-file)
too.

## Speed and size

One million items with four statements each (a 600 MB file) took about two
minutes on a laptop: a few seconds to check them, 40 seconds to load them and
the rest for the indexes. The database had 4 GB afterwards, and the importer
used less than 300 MB of memory.

The importer keeps the IDs in memory, not the documents. It uses all
processor cores to check them; the load itself depends on PostgreSQL and its
disk.
