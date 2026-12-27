---
title: Recent changes
sidebar_custom_props:
  icon: history
description: "GET /recent-changes: the newest revisions of all entities first."
---

# Recent changes

<span class="method get">GET</span> `/recent-changes`

Every revision of every entity, newest first: creations, edits, deletions
and restores, including properties created on the fly.

```bash
curl -s 'http://localhost:8080/recent-changes?limit=2&lang=tr'
```

```json
{
  "changes": [
    { "seq": 1042, "id": "E7", "kind": "item", "rev": 4, "action": "restore",
      "author": "static:alice", "author_name": "alice",
      "created_at": "2026-12-23T10:15:02Z",
      "label": { "lang": "tr", "value": "İstanbul" } },
    { "seq": 1041, "id": "E7", "kind": "item", "rev": 3, "action": "delete",
      "author": "static:alice", "author_name": "alice", "comment": "by mistake",
      "created_at": "2026-12-23T10:14:40Z",
      "label": { "lang": "tr", "value": "İstanbul" } }
  ],
  "next": 1041
}
```

The control panel shows the same list under
[Recent changes](/guide/concepts/revisions#in-the-control-panel).

| Field | |
|---|---|
| `seq` | The position of the change, in commit order. |
| `action` | `create`, `edit`, `delete` or `restore`. |
| `rev` | The revision; read it with [`/entities/{id}/revisions/{rev}`](./entities/history.md#read-a-revision). |
| `author`, `author_name`, `comment`, `created_at` | As in the [history](./entities/history.md). |
| `label` | The label as of that revision. |

## Query parameters

| Parameter | Example | |
|---|---|---|
| `kind` | `property` | Only changes to items, properties or schemas. |
| `lang` | `tr` | Language of `label`, along the fallback chain. |
| `limit` | `100` | Changes per page, 1–500. Default 50. |
| `before` | `1041` | The next (older) page: pass the `next` of the previous answer. |

## Errors

| Status | `code` | When |
|---|---|---|
| 400 | `bad_request` | An unknown `kind`, a `limit` outside 1–500, a malformed `before`. |
