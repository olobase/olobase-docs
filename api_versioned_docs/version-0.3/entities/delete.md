---
title: Delete and restore
sidebar_custom_props:
  icon: history
description: "DELETE /entities/{id} adds a deletion revision; POST /entities/{id}/restore brings the entity back."
---

# Delete and restore

Nothing is deleted physically. Deleting an entity adds a **deletion
revision**: the history stays, and it shows who deleted the entity, when and
why. A deleted entity can be restored.

## Delete

<span class="method delete">DELETE</span> `/entities/{id}?base_rev={rev}`

```bash
curl -s -X DELETE 'http://localhost:8080/entities/E7?base_rev=3&comment=duplicate%20of%20E2' \
  -H 'Authorization: Bearer <token>'
```

| Parameter | | |
|---|---|---|
| `base_rev` | required | The current revision, as for [updates](./update.md). A different value gives `409 edit_conflict`. |
| `comment` | optional | Why the entity was deleted (up to 500 characters). |

Response: `200 OK`

```json
{ "id": "E7", "rev": 4, "deleted": true }
```

**An entity that others link to cannot be deleted.** If another entity uses
it as a value, as a property, or in a schema, the answer is `409` with the
entities that link to it. Remove those links first; then the rule "every
linked entity exists" keeps holding.

```json
{
  "error": {
    "code": "entity_in_use",
    "message": "E7 is used by 2 other entities; remove those links first",
    "linked_from": ["E12", "E40"]
  }
}
```

[`GET /entities/{id}/links`](./links.md) lists the same entities.

### After deletion

- `GET /entities/{id}` (and `.ttl`, `.nt`, …) answers `410 Gone`, with the
  deletion revision and who deleted it:

  ```json
  {
    "error": {
      "code": "entity_deleted", "message": "E7 was deleted in revision 4",
      "id": "E7", "rev": 4, "deleted_by": "alice", "deleted_at": "2026-12-23T10:12:44Z"
    }
  }
  ```

- The [history](./history.md) and old revisions can still be read. The
  deletion revision has `"deleted": true` and holds the document as it was
  before the deletion.
- Updating or deleting it again answers `410`. Other entities cannot link to
  it (`entity_not_found`).
- It disappears from SPARQL, from [external ID lookups](./find-by-external-id.md)
  and from searches.
- Its labels are free again. Its **ID and key are never reused**: a deleted
  property's key cannot be given to another property, so old scripts never
  hit the wrong property by accident.

## Restore

<span class="method post">POST</span> `/entities/{id}/restore?base_rev={rev}`

```bash
curl -s -X POST 'http://localhost:8080/entities/E7/restore?base_rev=4' \
  -H 'Authorization: Bearer <token>'
```

| Parameter | | |
|---|---|---|
| `base_rev` | required | The deletion revision. |
| `comment` | optional | Why the entity was restored. |
| `keys` | optional | `false` names properties by ID in the response, as on [read](./read.md#query-parameters). |

The entity comes back with its document from before the deletion, as a new
revision. The response is the entity, as after an update (with `warnings` if
a [schema](/guide/concepts/schemas) applies).

A restore brings the document back exactly as it was, so rules added to
Olobase after it was written (for example "a property needs a label") do not
block it. Only what it relies on outside itself is checked. If that
changed in the meantime, the answer is `422` and nothing is restored: an
entity it links to was deleted too (`entity_not_found`; restore that one
first), or another property took its label (`property_label_not_unique`).

Restoring an entity that is not deleted gives `409 not_deleted`.

## In the control panel

**Delete this item** is at the bottom of the entity's **Edit** page. The reason
you enter is shown in the history.

![The part of the edit page for deleting an item, with a field for the reason and the button Delete](../img/panel/deletion-form.png)

The page of a deleted entity says who deleted it and offers
**Restore**.

## Delete all entities of a kind

<span class="method post">POST</span> `/entities/delete-all`

```bash
curl -s -X POST http://localhost:8080/entities/delete-all \
  -H 'Authorization: Bearer alice-token-0123456789' \
  -H 'Content-Type: application/json' \
  -d '{"kind": "item", "confirm": "delete all items"}'
```

```json
{ "kind": "item", "deleted": 42 }
```

| Field | | |
|---|---|---|
| `kind` | required | `item`, `property` or `schema`. |
| `confirm` | required | Exactly `delete all items`, `delete all properties` or `delete all schemas`. Anything else gives `400 confirmation_required`. |
| `comment` | optional | Written to every deletion revision. |

Everything happens in one transaction. Each entity gets its own deletion
revision, exactly as with `DELETE`, so each one can still be restored on its own.
If entities of another kind still link to them (items that use the properties,
for example), nothing is deleted and the answer is `409 entity_in_use` with
`linked_from`. Delete the items first, then the properties.

## Errors

| Status | `code` | When |
|---|---|---|
| 401 | `unauthorized`, `invalid_credentials` | No token, or a wrong one. |
| 404 | `not_found` | No such entity. |
| 409 | `edit_conflict` | `base_rev` is not the current revision. |
| 409 | `entity_in_use` | Delete: other entities link to it. Has `linked_from`. |
| 409 | `not_deleted` | Restore: the entity is not deleted. |
| 410 | `entity_deleted` | Delete: already deleted. |
| 422 | `validation_failed` | `base_rev` missing (`missing_field`), or the restored document is no longer valid. |
