---
title: Update an entity
sidebar_label: Update
sidebar_custom_props:
  icon: file-pen
description: "PUT /entities/{id}: replace the document, with optimistic locking."
---

# Update an entity

<span class="method put">PUT</span> `/entities/{id}`

Replaces the entity with a new version of the whole document and creates a
new revision. Needs a [token](../authentication.md).

## Request body

The complete entity document (the same fields as for
[create](./create.md#request-body)), plus:

| Field | | |
|---|---|---|
| `base_rev` | number | **Required.** The revision the edit is based on. |
| `comment` | string | Edit summary, at most 500 characters. |
| `id` | string | Optional; if sent, must match the URL. |

Fields left out are removed: to keep the descriptions, send them again.
Statements:

- with their `id` → kept or changed,
- without `id` → added,
- missing from the document → removed.

`kind` and `datatype` cannot change (`immutable_field`).

```bash
curl -s -X PUT http://localhost:8080/entities/E2 \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -d '{
    "base_rev": 1,
    "comment": "add description",
    "kind": "item",
    "labels": { "en": "Ada Lovelace" },
    "descriptions": { "en": "English mathematician" },
    "statements": {
      "instance_of": [ { "id": "f76666fc-01f0-4163-8fc2-cffeb03a1e9b",
                "value": { "type": "item", "value": "E1" } } ]
    }
  }'
```

## Response

`200 OK` with the stored entity and its new `rev`.

If the document is identical to the stored one, no revision is created and
the stored entity is returned unchanged.

If the document used property keys that did not exist yet, the response also has
`created_properties`. See
[Creating properties on the fly](/guide/concepts/data-model#creating-properties-on-the-fly).

## Edit conflicts

If the entity changed after `base_rev`, the update is refused:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "the entity changed since revision 1; current revision is 2",
    "current_rev": 2,
    "conflicts": []
  }
}
```

Reload the entity, re-apply the change and send it again with the new
`base_rev`. See [Revisions](/guide/concepts/revisions#optimistic-locking).

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field. |
| 401 | `unauthorized`, `invalid_credentials` | |
| 404 | `not_found` | No such entity. |
| 409 | `edit_conflict` | `base_rev` is not the current revision. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 422 | `validation_failed` | Invalid document; also `missing_field` (no `base_rev`), `id_mismatch`, `immutable_field`. |
