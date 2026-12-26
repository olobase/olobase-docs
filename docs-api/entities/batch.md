---
title: Write many entities
sidebar_label: Batch
sidebar_custom_props:
  icon: layers
description: "POST /entities/batch: create and update up to 10,000 entities in one transaction."
---

# Write many entities

<span class="method post">POST</span> `/entities/batch`

Creates and updates up to 10,000 entities with one request. Use it for
imports and bulk edits: it is much faster than one request per entity.
Needs a [token](../authentication.md).

- **All or nothing.** The batch is one transaction. If one entity is invalid,
  none is written.
- **The same rules as single writes.** Every entity is validated, gets its own
  revision, and shows up in the history, in search and in SPARQL.
- **New entities can link to each other**, with [local IDs](#local-ids).

## Request body

| Field | Type | |
|---|---|---|
| `entities` | entity[] | Required. At most 10,000. |
| `comment` | string | Edit summary for every entity that has none of its own. |

Each entry is an entity document, as for [create](./create.md#request-body)
and [update](./update.md#request-body). Its `id` decides what happens:

| `id` | |
|---|---|
| left out | A new entity is created. |
| `"_:name"` | A new entity is created. `_:name` is its [local ID](#local-ids) in this request. |
| `"E2"` | That entity is updated. Needs `base_rev` (or `rev`, as you read it). |

An entity can appear only once in a batch. An update replaces the whole
document, as with `PUT`.

| Query parameter | Default | |
|---|---|---|
| `dry_run` | `false` | `true`: check everything, write nothing. |
| `keys` | `true` | `false`: name properties by ID in the paths of `warnings`. |

```bash
curl -s -X POST http://localhost:8080/entities/batch \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{
    "comment": "import of the staff list",
    "entities": [
      { "id": "_:person", "kind": "item", "labels": { "en": "person" } },
      { "id": "_:ada", "kind": "item", "labels": { "en": "Ada Lovelace" },
        "statements": {
          "instance_of": [ { "value": { "type": "item", "value": "_:person" } } ]
        } },
      { "id": "E7", "base_rev": 3, "kind": "item", "labels": { "en": "Berlin" } }
    ]
  }'
```

## Response

`200 OK`. The results are in the order of the request:

```json
{
  "dry_run": false,
  "created": 2,
  "updated": 1,
  "unchanged": 0,
  "entities": [
    { "id": "E8", "rev": 1, "status": "created", "local_id": "_:person" },
    { "id": "E9", "rev": 1, "status": "created", "local_id": "_:ada" },
    { "id": "E7", "rev": 4, "status": "updated" }
  ]
}
```

`unchanged` means that the document is the same as the stored one; no
revision is created.

Two more fields appear when there is something to say:

- `created_properties`: properties created because the batch used their keys.
  See [Creating properties on the fly](/guide/concepts/data-model#creating-properties-on-the-fly).
- `warnings`: what a [schema](/guide/concepts/schemas) expected and did not
  find. Paths start with the entry: `entities[1].statements.email`.

## Local IDs

A new entity has no ID yet. Give it a local ID that starts with `_:`, and use
that wherever the request expects an entity ID:

- item and property values, in statements, qualifiers and references,
- the `unit` of a quantity and the `globe` of a coordinate,
- the types in a schema's `applies_to` and `target`.

The order of the entries does not matter. Local IDs are valid only within one
request and are not stored. In a value of type `string`, `_:name` is ordinary
text.

Properties in `statements` are named by key, not by local ID. A property
created in the same batch can be used by its key right away:

```json
{
  "entities": [
    { "kind": "property", "key": "born", "datatype": "time", "labels": { "en": "date of birth" } },
    { "kind": "item", "labels": { "en": "Ada Lovelace" },
      "statements": {
        "born": [ { "value": { "type": "time", "value": "1815-12-10",
                               "precision": "day", "calendar": "gregorian" } } ]
      } }
  ]
}
```

## Check first

`?dry_run=true` runs every check and returns the same answer or the same
errors, but writes nothing. New entities have no `id` in the result, and no
entry has a `rev`.

A rejected batch can use up ID numbers, so the next entity may skip some. A
dry run does not use any.

## Errors

All violations of all entities are returned at once. Each `path` starts with
the position of the entity in the request, counted from 0:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "document has 1 validation error",
    "violations": [
      { "path": "entities[1].statements.instance_of[0].value",
        "code": "entity_not_found", "message": "E999 does not exist",
        "params": { "id": "E999" } }
    ]
  }
}
```

Updates based on an older revision are merged, as in
[single updates](./update.md#edit-conflicts). If some cannot be merged, the
answer is `409 edit_conflict` and `entries` lists each of them:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "1 entity of the batch changed since their base revision and could not be merged",
    "entries": [
      { "index": 2, "id": "E7", "current_rev": 5,
        "conflicts": [ { "path": "labels.en", "base": "Berlin", "theirs": "Berlin (city)", "ours": "Berlin, Germany" } ] }
    ]
  }
}
```

Read those entities again, or leave them out, and send the batch again.

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field, wrong field type. The message names the entry. |
| 401 | `unauthorized`, `invalid_credentials` | See [Authentication](../authentication.md). |
| 409 | `edit_conflict` | Updates that could not be merged; see `entries`. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 413 | `too_large` | More than 10,000 entities or 64 MB. Split the batch. |
| 422 | `validation_failed` | One or more entities are invalid; see `violations`. |

## Large imports

Split the data into batches and send them one after another. When entities in
different batches link to each other, there are two ways:

- Create the targets first (types, units, places), then the entities that
  link to them. The response gives the IDs.
- Create all entities without the links, then add the links with updates.

A failed batch leaves nothing behind, so it can be corrected and sent again.
To make an import repeatable, store the source's own ID as an `external_id`
and [look it up](./find-by-external-id.md) before you write.

A reverse proxy in front of Olobase may have a lower limit for request
bodies. nginx allows 1 MB by default; raise it with
`client_max_body_size 64m;`.

The body may be [compressed](../index.md#compression-and-http2); the 64 MB
limit counts the unpacked size.

This Python example sends a list of documents in batches:

```python
import requests

API = "http://localhost:8080"
auth = {"Authorization": "Bearer alice-token-0123456789"}

def write(docs, size=5000):
    for i in range(0, len(docs), size):
        batch = {"comment": "import", "entities": docs[i:i + size]}
        r = requests.post(f"{API}/entities/batch", json=batch, headers=auth)
        if not r.ok:
            for v in r.json()["error"].get("violations", []):
                print(v["path"], v["message"])
            r.raise_for_status()
        yield from r.json()["entities"]
```
