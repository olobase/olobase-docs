---
title: Export entities
sidebar_label: Export
sidebar_custom_props:
  icon: download
description: "GET /entities/export: every entity as NDJSON, one per line."
---

# Export entities

<span class="method get">GET</span> `/entities/export`

Returns whole entities, one JSON document per line
([NDJSON](https://github.com/ndjson/ndjson-spec), `application/x-ndjson`).
Each line is the same document as [`GET /entities/{id}`](./read.md), with
all languages. Deleted entities are left out. No authentication.

```bash
curl -s --compressed http://localhost:8080/entities/export > entities.ndjson
```

```json
{"id":"E1","rev":1,"kind":"item","labels":{"en":"human"}}
{"id":"E2","rev":3,"kind":"item","labels":{"en":"Ada Lovelace"},"statements":{"instance_of":[…]}}
{"id":"P1","rev":1,"kind":"property","key":"instance_of","datatype":"item","labels":{"en":"instance of"}}
```

The order is that of the [list](./list.md): items, then properties, then
schemas, each by ID number.

## Query parameters

| Parameter | Example | |
|---|---|---|
| `kind` | `item` | Only `item`, `property` or `schema`. |
| `type` | `E5` | Only items of this type, as in the [list](./list.md#query-parameters). |
| `after` | `E1500` | Only what comes after this entity in the order. Use it to [continue](#interrupted-exports). |
| `keys` | `false` | Name properties by ID instead of key. |

## Reading it

The server sends the entities while it reads them, so the export has no size
limit and starts at once. Read it line by line, and neither side has to hold
it in memory:

```python
import json, requests

with requests.get("http://localhost:8080/entities/export?kind=item", stream=True) as r:
    r.raise_for_status()
    for line in r.iter_lines():
        entity = json.loads(line)
        print(entity["id"], entity.get("labels", {}).get("en"))
```

With `jq`, one row per item:

```bash
curl -s 'http://localhost:8080/entities/export?type=E5' \
  | jq -r '[.id, .labels.en] | @tsv'
```

To change entities in bulk, edit the lines and send them back in
[batches](./batch.md): each line has the `rev` that an update needs.

To load an export into an empty installation, with the same IDs, use
[`olobase import`](/guide/operations/bulk-import). The revision history is not
part of an export.

## Interrupted exports

The status `200` is sent before the last entity is read. If the server cannot
finish, it cuts the connection, and the client reports an incomplete
transfer. curl exits with an error code. Continue after the last complete
line:

```bash
curl -s 'http://localhost:8080/entities/export?after=E1500'
```

## Changes during the export

Every entity is complete and consistent in itself, but the export is not a
snapshot of one moment: an entity that is edited meanwhile appears in its old
or its new version. To catch up afterwards, read the
[recent changes](../recent-changes.md).

For RDF from a single snapshot, use the command
[`olobase dump`](/guide/operations/sync-and-rebuild#full-rebuild-from-a-dump).

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Unknown `kind`, malformed `type` or `after`. |
