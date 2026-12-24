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
| `base_rev` | number | **Required.** The revision the edit is based on: the `rev` of the last response you got for this entity. Sending that `rev` field unchanged works too. See [Read, change, write](#read-change-write). |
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

## Read, change, write

An update replaces the whole document, so a client first needs the current
version. The usual flow:

1. `GET /entities/{id}` returns the document and its `rev`.
2. Change the document.
3. Send it back with `PUT`, as it is.

The document you read can be sent back unchanged: its `rev` field counts as
`base_rev`, and fields the server only adds to responses
(`referenced_labels`, `created_properties`) are ignored. The response of a
`PUT` can be used the same way for the next update.

You never compute revision numbers yourself: the server sets `rev`, and you
send back the last one you received. Every response carries it: create
returns `rev: 1`, a read returns the current revision, an update returns the
new one.

```bash
T='Authorization: Bearer alice-token-0123456789'

# 1. Read: the response has "rev": 3
curl -s http://localhost:8080/entities/E4 > e4.json

# 2. Change: add a website
jq '.statements.website = [{"value":{"type":"url","value":"https://opendata.example.org"}}]' \
   e4.json > edit.json

# 3. Write: the response has "rev": 4
curl -s -X PUT http://localhost:8080/entities/E4 -H "$T" -d @edit.json
```

The same in Python:

```python
import requests

API = "http://localhost:8080"
auth = {"Authorization": "Bearer alice-token-0123456789"}

e = requests.get(f"{API}/entities/E4").json()
e["statements"]["website"] = [
    {"value": {"type": "url", "value": "https://opendata.example.org"}}
]

r = requests.put(f"{API}/entities/E4", json=e, headers=auth)
r.raise_for_status()
print(r.json()["rev"])         # the new revision
```

- Keep statement `id`s as they came: they tell the server which statements
  are kept.
- For several updates in a row, change and send each `PUT` response; there is
  no need to read again.
- Read without `languages` or `lang` when you are going to write back: those
  parameters leave out terms, and an update removes what it does not contain.
- If you send both `rev` and `base_rev`, they must be equal (`rev_mismatch`).
- If somebody else saved in between, the server merges both changes. Only
  when you both changed the same part differently is the answer
  `409 edit_conflict`. See [Edit conflicts](#edit-conflicts).

## Response

`200 OK` with the stored entity and its new `rev`.

If the document is identical to the stored one, no revision is created and
the stored entity is returned unchanged.

If the document used property keys that did not exist yet, the response also has
`created_properties`. See
[Creating properties on the fly](/guide/concepts/data-model#creating-properties-on-the-fly).

## Edit conflicts

If the entity changed after `base_rev`, the server does not refuse at once.
It merges three versions: `base_rev` (where you started), the current
revision (theirs) and your document (ours).

- A part changed on one side only takes that side.
- A part both sides changed to the same result is fine.
- A part both sides changed differently is a **conflict**.

The parts are: each language's label and description; each property or
schema setting (`key`, `formatter_url`, …); each statement, matched by its
`id`, and within it the value, the rank, the qualifiers and the references.
Aliases merge per language as a set, so different additions never conflict.
A statement one side removed and the other changed is a conflict.

A merged document is checked and saved like any update; the response is the
new revision. If there are conflicts, nothing is saved:

```json
{
  "error": {
    "code": "edit_conflict",
    "message": "1 part was changed both here and in the current revision 3",
    "current_rev": 3,
    "conflicts": [
      { "path": "labels.en",
        "base": "Ada", "theirs": "Ada Lovelace", "ours": "Countess of Lovelace" }
    ],
    "merged": { "kind": "item", "labels": { "en": "Countess of Lovelace" },
                "descriptions": { "en": "mathematician" }, "…": "…" }
  }
}
```

Each conflict has the `path` of the part (index in your document, or in the
current revision if you removed the statement), `statement_id` for statement
parts, and the three versions. A side that does not have the part, such as a
removed statement, is left out. Property IDs appear as IDs.

`merged` is the document with everything that did merge, and your side in
each conflicting part. To resolve, take `merged`, put the value you want in
each conflicting part (find statements by `statement_id`, since their
position in `merged` can differ), and send it with `base_rev` set to
`current_rev`. See
[Revisions](/guide/concepts/revisions#optimistic-locking).

## Errors

| Status | Code | |
|---|---|---|
| 400 | `bad_request` | Not JSON, unknown field. |
| 401 | `unauthorized`, `invalid_credentials` | |
| 404 | `not_found` | No such entity. |
| 409 | `edit_conflict` | Changed since `base_rev`, and the same parts differently. Has `conflicts`. |
| 409 | `key_conflict` | Other writes kept creating the same new property key. Send the request again. |
| 422 | `validation_failed` | Invalid document; also `missing_field` (no `base_rev` or `rev`), `rev_mismatch`, `id_mismatch`, `immutable_field`, `unknown_revision` (no such `base_rev`). |
