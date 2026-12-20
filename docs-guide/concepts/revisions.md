---
title: Revisions
sidebar_custom_props:
  icon: history
description: "Every edit is a revision; optimistic locking prevents lost updates."
---

# Revisions

Every change to an entity creates a **revision**. Nothing is overwritten
without a trace.

## What a revision records

```json
{
  "rev": 2,
  "author": "static:alice",
  "author_name": "alice",
  "comment": "add description",
  "created_at": "2026-12-20T13:42:17.709064Z"
}
```

| Field | |
|---|---|
| `rev` | The revision number of the entity: 1, 2, 3, … |
| `author` | A stable, opaque identifier of who made the change, from the identity provider. |
| `author_name` | The display name at the time of the edit. |
| `comment` | The edit summary, if one was given (at most 500 characters). |
| `created_at` | When the change was saved. |

Each revision also stores the full document, so any past version can be read
back: [History](/api/entities/history).

An update whose document is identical to the stored one (a *null edit*)
creates no revision.

## Optimistic locking

Every update says which revision it is based on:

```json
{ "base_rev": 2, "kind": "item", "labels": { "en": "Ada Lovelace" } }
```

If somebody else saved in the meantime, the update is refused with
**409 Conflict**:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "the entity changed since revision 2; current revision is 3",
    "current_rev": 3,
    "conflicts": []
  }
}
```

```mermaid
sequenceDiagram
    participant A as Alice
    participant S as olobase
    participant B as Bob

    A->>S: GET /entities/E2
    S-->>A: rev 1
    B->>S: GET /entities/E2
    S-->>B: rev 1
    A->>S: PUT /entities/E2 (base_rev 1)
    S-->>A: 200 OK, rev 2
    B->>S: PUT /entities/E2 (base_rev 1)
    S-->>B: 409 edit_conflict, current_rev 2
    B->>S: GET /entities/E2
    S-->>B: rev 2 (with Alice's change)
    Note over B: re-applies the change
    B->>S: PUT /entities/E2 (base_rev 2)
    S-->>B: 200 OK, rev 3
```

The client then reloads the entity, re-applies its change and tries again.
Two people can therefore never silently overwrite each other's work.

## Authors and identity

Olobase has no user accounts. Writers are authenticated by an identity
provider (in v0.1: static tokens configured on the server), and the revision
records the identifier and display name it supplies. See
[Authentication](/api/authentication).
