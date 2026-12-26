---
title: List entities
sidebar_label: List
sidebar_custom_props:
  icon: list-tree
description: "GET /entities: entities in ID order, by kind or type, one page at a time."
---

# List entities

<span class="method get">GET</span> `/entities`

Lists entities in order: items, then properties, then schemas, each by ID
number (`E2` before `E10`). Each entry has one label and one description, not
the whole document. Deleted entities are not listed. To get whole documents,
use the [export](./export.md).

```bash
curl -s 'http://localhost:8080/entities?kind=property&lang=tr'
```

```json
{
  "entities": [
    { "id": "P1", "kind": "property", "rev": 1, "key": "instance_of", "datatype": "item",
      "label": { "lang": "tr", "value": "örneği" } },
    { "id": "P2", "kind": "property", "rev": 3, "key": "start_time", "datatype": "time",
      "label": { "lang": "en", "value": "start time" },
      "description": { "lang": "en", "value": "when it begins" } }
  ],
  "next": null
}
```

## Query parameters

| Parameter | Example | |
|---|---|---|
| `kind` | `item` | Only `item`, `property` or `schema`. |
| `type` | `E5` | Only items of this type: items whose [type property](/guide/concepts/schemas#the-type-property) (`instance_of` by default) has this value. Deprecated statements do not count. |
| `lang` | `tr` | Language of `label` and `description`, along the [fallback chain](/guide/concepts/languages#fallback). The `lang` in each shows the language found. |
| `limit` | `100` | Entries per page, 1–500. Default 50. |
| `after` | `E50` | The next page: pass the `next` of the previous answer. |

`key` and `datatype` are present for properties (and `key` for schemas).

## Pages

`next` is the ID to continue after; `null` on the last page. Pages are
stable while entities are added: a new entity appears at the end of its
kind, never shifting entries between pages.

```bash
curl -s 'http://localhost:8080/entities?type=E5&limit=100'
curl -s 'http://localhost:8080/entities?type=E5&limit=100&after=E812'
```

With `?external=` the same path [finds entities by external
ID](./find-by-external-id.md) instead.

## Errors

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | An unknown `kind`, a `limit` outside 1–500, a malformed `after` or `type`. |
