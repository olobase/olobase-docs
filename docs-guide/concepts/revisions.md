---
title: Revisions
---

# Revisions

Every change to an entity creates a **revision**. Nothing is overwritten
without a trace.

## What a revision records

```json
{
  "rev": 2,
  "author": "static:ayse",
  "author_name": "ayse",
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

The client then reloads the entity, re-applies its change and tries again.
Two people can therefore never silently overwrite each other's work.

## Authors and identity

Olobase has no user accounts. Writers are authenticated by an identity
provider (in v0.1: static tokens configured on the server), and the revision
records the identifier and display name it supplies. See
[Authentication](/api/authentication).
