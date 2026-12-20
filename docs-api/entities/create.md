---
title: Create an entity
sidebar_label: Create
---

# Create an entity

<span class="method post">POST</span> `/entities`

Creates an item or a property. The server assigns the ID and the IDs of the
statements. Needs a [token](../authentication.md).

## Request body

The entity document, plus an optional edit summary:

| Field | Type | |
|---|---|---|
| `kind` | `"item"` \| `"property"` | Required. |
| `datatype` | string | Required for properties, not allowed for items. See [datatypes](/guide/concepts/data-model#datatypes). |
| `labels` | object: language → string | |
| `descriptions` | object: language → string | |
| `aliases` | object: language → string[] | |
| `statements` | object: property ID → statement[] | See [Statements](/guide/concepts/statements). |
| `formatter_url` | string | `external_id` properties only. |
| `equivalent_iri` | string | `external_id` properties only. |
| `comment` | string | Edit summary, at most 500 characters. |

`id` and `base_rev` must not be sent.

```bash
curl -s -X POST http://localhost:8080/entities \
  -H 'Authorization: Bearer ayse-token-0123456789' \
  -d '{
    "kind": "item",
    "labels": { "en": "Ada Lovelace" },
    "statements": {
      "P1": [ { "value": { "type": "item", "value": "E1" } } ]
    },
    "comment": "new item"
  }'
```

## Response

`201 Created`, with a `Location: /entities/E2` header and the stored entity:

```json
{
  "id": "E2",
  "rev": 1,
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "statements": {
    "P1": [
      { "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b", "rank": "normal",
        "value": { "type": "item", "value": "E1" } }
    ]
  }
}
```

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field, wrong field type. |
| 401 | `unauthorized`, `invalid_credentials` | See [Authentication](../authentication.md). |
| 422 | `validation_failed` | The document is invalid; see `violations`. |
