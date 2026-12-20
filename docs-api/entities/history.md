---
title: History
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
    { "rev": 2, "author": "static:ayse", "author_name": "ayse",
      "comment": "add description", "created_at": "2026-12-20T13:42:17.709064Z" },
    { "rev": 1, "author": "static:ayse", "author_name": "ayse",
      "created_at": "2026-12-20T13:42:06.911201Z" }
  ]
}
```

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
    "rev": 1, "author": "static:ayse", "author_name": "ayse",
    "created_at": "2026-12-20T13:42:06.911201Z"
  }
}
```

| Status | Code | |
|---|---|---|
| 404 | `not_found` | No such entity or revision. |
