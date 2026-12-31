---
title: Revisions
sidebar_custom_props:
  icon: history
description: "Every edit is a revision; concurrent edits are merged, never lost."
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

If somebody else saved in the meantime, the server **merges** the two
changes, like a three-way merge in version control: it compares your document
and the current revision with the revision you started from. When you
changed different parts (Alice added a description, Bob renamed the item),
both changes are kept and saved as a new revision.

```mermaid
sequenceDiagram
    participant A as Alice
    participant S as olobase
    participant B as Bob

    A->>S: GET /entities/E2
    S-->>A: rev 1
    B->>S: GET /entities/E2
    S-->>B: rev 1
    A->>S: PUT /entities/E2 (base_rev 1, new description)
    S-->>A: 200 OK, rev 2
    B->>S: PUT /entities/E2 (base_rev 1, new label)
    Note over S: merges rev 1, rev 2 and Bob's document
    S-->>B: 200 OK, rev 3 (description and label)
```

Only when both changed the **same part differently** (both renamed it, to
different names) is the update refused with **409 Conflict**, listing each
conflicting part with the three versions:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "1 part was changed both here and in the current revision 3",
    "current_rev": 3,
    "conflicts": [
      { "path": "labels.en",
        "base": "Ada", "theirs": "Ada Lovelace", "ours": "Countess of Lovelace" }
    ]
  }
}
```

The client then chooses a value for each conflict and sends the document
again with `base_rev` set to `current_rev`. Two people can therefore never
silently overwrite each other's work. The parts that are merged one by one
are listed under [Edit conflicts](/api/entities/update#edit-conflicts).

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

## In the control panel

**History**, next to **Read** and **Edit** on every entity's page, lists the
revisions: who changed what, when, and with which summary.

![The history of Ada Lovelace: four revisions by alice and bob, each with its summary and the parts it added](../img/panel/history.png)

**Compare:** choose two revisions with the circles and click **Compare**. A
click on one revision shows what it changed from the one before.

![Revision 3 compared with revision 2: two descriptions and two aliases were added, shown in green in the column After](../img/panel/diff.png)

**Go back to an old version:** open the revision and click **Revert to this
revision…**. You first see what will change. A revert is a new revision, so
it can be undone the same way.

![The preview of a revert to revision 3: the statements that will be removed are shown in red, with a field for a comment and the buttons Revert and Cancel](../img/panel/revert.png)

**Edit conflicts:** if someone else saved while you were editing, the panel
merges both changes. It asks only about the parts you both changed: choose a
version for each and click **Save with these choices**.

![An edit conflict: the English description was changed on both sides, with a choice between "Yours" and "Theirs"](../img/panel/conflict.png)

**Recent changes** in the menu shows the newest revisions of all entities.

![The page Recent changes: edits and new entities, grouped by day](../img/panel/recent-changes.png)

## Authors and identity

Olobase stores no passwords. People sign in through an external provider
(Google, ORCID, GitHub, an OpenID Connect server, …) and become members;
scripts use API keys or static tokens. Every revision records the writer's
identifier and display name. See [Authentication](/api/authentication) and
[Sign-in providers](/guide/operations/sign-in-providers).
