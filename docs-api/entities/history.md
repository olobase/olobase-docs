---
title: History
sidebar_custom_props:
  icon: history
description: "List revisions, read past versions, compare and revert them."
---

# History

This page describes the API. For the same in the control panel, with
pictures, see [Revisions](/guide/concepts/revisions#in-the-control-panel).

## List revisions

<span class="method get">GET</span> `/entities/{id}/history`

All revisions of an entity, newest first.

```bash
curl -s http://localhost:8080/entities/E2/history
```

```json
{
  "id": "E2",
  "revisions": [
    { "rev": 2, "author": "static:alice", "author_name": "alice",
      "comment": "add description", "created_at": "2026-12-20T13:42:17.709064Z" },
    { "rev": 1, "author": "static:alice", "author_name": "alice",
      "created_at": "2026-12-20T13:42:06.911201Z" }
  ]
}
```

A revision that [deleted](./delete.md) the entity has `"deleted": true`. Its
document is the one from before the deletion.

## Read a revision

<span class="method get">GET</span> `/entities/{id}/revisions/{rev}`

The entity as it was at that revision, with the revision's metadata:

```bash
curl -s http://localhost:8080/entities/E2/revisions/1
```

```json
{
  "id": "E2",
  "rev": 1,
  "kind": "item",
  "labels": { "en": "Ada Lovelace" },
  "statements": { "…": "…" },
  "revision": {
    "rev": 1, "author": "static:alice", "author_name": "alice",
    "created_at": "2026-12-20T13:42:06.911201Z"
  }
}
```

| Status | Code | |
|---|---|---|
| 404 | `not_found` | No such entity or revision. |

## Compare two revisions

<span class="method get">GET</span> `/entities/{id}/diff?from={rev}&to={rev}`

What changed between two revisions, computed by the server so that every
client shows the same diff.

| Parameter | |
|---|---|
| `to` | The revision to compare to. Required. |
| `from` | The revision to compare from. Defaults to the one before `to`. May be newer than `to`: then the diff shows what a [revert](#revert-to-a-revision) to `to` would change. `0` compares with nothing, so every part of `to` is an addition. |
| `lang` | Language of `referenced_labels`, e.g. `tr`. Defaults to the server's fallback chain. |

```bash
curl -s "http://localhost:8080/entities/E2/diff?to=2&lang=en"
```

```json
{
  "id": "E2",
  "from": { "rev": 1, "author": "static:alice", "author_name": "alice",
            "created_at": "2026-12-20T13:42:06.911201Z" },
  "to":   { "rev": 2, "author": "static:alice", "author_name": "alice",
            "comment": "full name, Turkish label",
            "created_at": "2026-12-20T13:42:17.709064Z" },
  "changes": [
    { "op": "changed", "path": "labels.en", "old": "Ada", "new": "Ada Lovelace" },
    { "op": "added", "path": "labels.tr", "new": "Ada" },
    { "op": "changed", "path": "statements.P1[0].rank",
      "property": "P1", "statement": "8f0c2a4e-1b3d-4c5e-9f60-718293a4b5c6",
      "old": "normal", "new": "preferred" }
  ],
  "referenced_labels": {
    "P1": { "lang": "en", "value": "instance of" },
    "E1": { "lang": "en", "value": "human" }
  }
}
```

Each change has:

- **`op`**: `added`, `removed` or `changed`. `old` is absent for additions,
  `new` for removals.
- **`path`**: the changed part, in the shape of the entity document. The
  index is the one in `to` (in `from` for removals).
- **`property`** and **`statement`**: set for changes inside a statement.

How parts are compared:

- **Labels and descriptions** per language; **aliases** one name at a time.
- **Statements** by their ID. Within a statement, the rank and the value are
  compared as a whole. Qualifier values and references have no ID and are
  compared by content: an edited qualifier value shows as one removed and one
  added value.
- **Property and schema settings** (`datatype`, `key`, `fields`, …) as a whole.
- Moving a statement within its property is not a change.

Property IDs stay IDs here (they appear in paths); `referenced_labels` names
every property and entity that either revision mentions. A revision that
deleted the entity has the content from before the deletion, so its diff
is empty.

| Status | Code | |
|---|---|---|
| 404 | `not_found` | No such entity or revision. |

## Revert to a revision

<span class="method post">POST</span> `/entities/{id}/revert`

Brings back the content an entity had at an earlier revision. This writes a
**new revision**; the history stays as it is, so a revert can itself be
reverted. Requires a [write token](../authentication.md).

```bash
curl -s -X POST http://localhost:8080/entities/E2/revert \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{ "to_rev": 1, "base_rev": 2, "comment": "undo vandalism" }'
```

| Field | |
|---|---|
| `to_rev` | The revision whose content comes back. Required. |
| `base_rev` | The current revision, as for an [update](./update.md). Required. |
| `comment` | Optional. Defaults to `Revert to revision {to_rev}`. |

The response is the entity as written, like the response of an update.
Statements of the old revision keep their IDs, also those removed since.
Reverting to the content the entity already has writes nothing and returns
the current revision.

What is checked: like a [restore](./delete.md), rules on the document's own
shape do not block a revert, since that content was valid when it was written.
Link targets must still exist, and labels and keys must still be unique.
To see what a revert will change, [compare](#compare-two-revisions) the
current revision with `to_rev` first.

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Missing `to_rev`, or an unknown field. |
| 404 | `not_found` | No such entity or revision. |
| 409 | `edit_conflict` | `base_rev` is not the current revision. |
| 410 | `entity_deleted` | The entity is deleted; [restore](./delete.md#restore) it first. |
| 422 | `validation_failed` | A linked entity no longer exists, or a label or key is taken. |
