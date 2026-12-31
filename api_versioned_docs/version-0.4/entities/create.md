---
title: Create an entity
sidebar_label: Create
sidebar_custom_props:
  icon: file-plus
description: "POST /entities: create an item or a property."
---

# Create an entity

<span class="method post">POST</span> `/entities`

Creates an item or a property. The server assigns the ID and the IDs of the
statements. Needs a [token](../authentication.md). To write many entities at
once, use a [batch](./batch.md).

## Request body

The entity document, plus an optional edit summary:

| Field | Type | |
|---|---|---|
| `kind` | `"item"` \| `"property"` | Required. |
| `datatype` | string | Required for properties, not allowed for items. See [datatypes](/guide/concepts/data-model#datatypes). |
| `key` | string | Properties only. The name used for the property in documents, such as `instance_of`. Optional: if omitted, the server suggests one from the label; on update, the stored key is kept. See [property keys](/guide/concepts/data-model#property-keys). |
| `labels` | object: language → string | |
| `descriptions` | object: language → string | |
| `aliases` | object: language → string[] | |
| `statements` | object: property ID or key → statement[] | See [Statements](/guide/concepts/statements). |
| `formatter_url` | string | `external_id` properties only. |
| `equivalent_iri` | string | `external_id` properties only. |
| `comment` | string | Edit summary, at most 500 characters. |

`id`, `rev` and `base_rev` must not be sent.

```bash
curl -s -X POST http://localhost:8080/entities \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{
    "kind": "item",
    "labels": { "en": "Ada Lovelace" },
    "statements": {
      "instance_of": [ { "value": { "type": "item", "value": "E1" } } ]
    },
    "comment": "new item"
  }'
```

## Response

`201 Created`, with a `Location: /entities/E2` header (with the path of
`OLOBASE_PUBLIC_URL` in front, if it has one) and the stored entity:

```json
{
  "id": "E2",
  "rev": 1,
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "statements": {
    "instance_of": [
      { "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b", "rank": "normal",
        "value": { "type": "item", "value": "E1" } }
    ]
  }
}
```

If the document used property keys that did not exist yet, the response also has
`created_properties`. See
[Creating properties on the fly](/guide/concepts/data-model#creating-properties-on-the-fly).

If a [schema](/guide/concepts/schemas) applies to the item and the item
differs from it, the response has `warnings`. The item is saved either way.
Update responses work the same.

To create a schema, send `"kind": "schema"`; see [Schemas](/guide/concepts/schemas).

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field, wrong field type. |
| 401 | `unauthorized`, `invalid_credentials` | See [Authentication](../authentication.md). |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 422 | `validation_failed` | The document is invalid; see `violations`. |
