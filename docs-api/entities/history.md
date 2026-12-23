---
title: History
sidebar_custom_props:
  icon: history
description: "List revisions and read past versions."
---

# History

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
