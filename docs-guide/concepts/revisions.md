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
| `rev` | The revision number of the entity: 1, 2, 3, …. The server sets it; clients never increase it themselves. |
| `author` | A stable, opaque identifier of who made the change, from the identity provider. |
| `author_name` | The display name at the time of the edit. |
| `comment` | The edit summary, if one was given (at most 500 characters). |
| `created_at` | When the change was saved. |

Each revision also stores the full document, so any past version can be read
back: [History](/api/entities/history).

An update whose document is identical to the stored one (a *null edit*)
creates no revision.

## Optimistic locking

An update replaces the whole document. Without a check, two people editing
the same entity would silently undo each other's changes: the one who saves
last sends a document that does not contain the other's edit.

So every update says which revision it is based on, the `rev` the client
received when it read the entity:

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

`base_rev` is required on every update; there is no way to switch the check
off. In practice it is never typed by hand: a client sends back the document it
got from its last read or write, and its `rev` counts as `base_rev`. See
[Read, change, write](/api/entities/update#read-change-write).

## Deletion is a revision too

Deleting an entity does not remove it: it adds a revision marked
`"deleted": true`. The history stays readable, the entity can be
[restored](/api/entities/delete#restore), and its ID and key are never
given to anything else. An entity that other entities link to cannot be
deleted until those links are removed. See
[Delete and restore](/api/entities/delete).

## Authors and identity

Olobase has no user accounts. Writers are authenticated by an identity
provider (in v0.1: static tokens configured on the server), and the revision
records the identifier and display name it supplies. See
[Authentication](/api/authentication).
